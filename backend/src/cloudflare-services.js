import {canAccessEyeOfHorus} from "./staff-capabilities.js";
const CF_API = "https://api.cloudflare.com/client/v4";
const IMAGE_TYPES = new Set(["image/jpeg","image/png","image/gif","image/webp","image/avif"]);

function isLordVader(user) {
  return canAccessEyeOfHorus(user);
}
function safeName(value) {
  return String(value || "creator-art").replace(/[\\/\x00-\x1f\x7f]/g,"_").trim().slice(0,180) || "creator-art";
}
async function cfRequest(env, path, method = "GET", body = undefined, tokenOverride = undefined) {
  const token = tokenOverride || env.CLOUDFLARE_API_TOKEN;
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !account) throw new Error("Cloudflare integration credentials are not configured.");
  const response = await fetch(CF_API + "/accounts/" + encodeURIComponent(account) + path, {
    method,
    headers: { Authorization: "Bearer " + token, ...(body === undefined ? {} : {"content-type":"application/json"}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const message = data.errors?.map(x=>x.message).filter(Boolean).join("; ") || "Cloudflare API request failed.";
    throw new Error(message);
  }
  return data.result;
}
async function cloudflareSchemaReady(env) {
  const row = await env.DB.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type=? AND name=? AND EXISTS (SELECT 1 FROM sqlite_master WHERE type=? AND name=?) AND EXISTS (SELECT 1 FROM sqlite_master WHERE type=? AND name=?)").bind("table","cloudflare_image_assets","table","chaosphere_realtime_meetings","table","cloudflare_stream_videos").first();
  return row?.ok === 1;
}
function schemaPending(json, origin) {
  return json({error:"The Cloudflare integration database migration is not applied yet."},503,origin);
}
function unavailable(json, origin, service) {
  return json({error:service+" is not configured yet. The required Worker secret or application setting is missing."},503,origin);
}
function realtimeKitToken(env) {
  // Prefer a dedicated least-privilege credential; fall back to the already-configured
  // Cloudflare account token so calling can operate without a second manual secret.
  return env.REALTIMEKIT_API_TOKEN || env.CLOUDFLARE_API_TOKEN;
}
function meetingPath(env, meetingId, suffix = "") {
  return "/realtime/kit/" + encodeURIComponent(env.REALTIMEKIT_APP_ID) + "/meetings" + (meetingId ? "/" + encodeURIComponent(meetingId) : "") + suffix;
}
async function createStreamPlayback(env) {
  const inputId=encodeURIComponent(env.STREAM_LIVE_INPUT_ID);
  const tokenResult=await cfRequest(env,"/stream/"+inputId+"/token","POST",{
    exp:Math.floor(Date.now()/1000)+3600
  });
  if(!tokenResult?.token)throw new Error("Cloudflare Stream did not return a signed playback token.");
  const base="https://customer-"+env.STREAM_CUSTOMER_CODE+".cloudflarestream.com/"+tokenResult.token;
  return {
    inputId:env.STREAM_LIVE_INPUT_ID,
    playerUrl:base+"/iframe",
    hlsUrl:base+"/manifest/video.m3u8",
    expiresAt:new Date((Math.floor(Date.now()/1000)+3600)*1000).toISOString()
  };
}
async function createParticipant(env, meetingId, user, preset) {
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 60 * 1000);
  const result = await cfRequest(env, meetingPath(env,meetingId,"/participants"),"POST",{
    name:String(user.display_name || user.username || "Knightfall member").slice(0,80),
    custom_participant_id:String(user.id)+":"+crypto.randomUUID(),
    preset_name:preset,
    token:{not_before:now.toISOString(),expires_on:expires.toISOString()}
  }, realtimeKitToken(env));
  const authToken = result?.authToken || result?.auth_token || result?.token;
  if (!authToken) throw new Error("RealtimeKit did not return a participant authentication token.");
  return authToken;
}

export async function handleCloudflareServices(request, env, url, {
  getUser, json, origin, rateLimit, audit, canAccessCreatorFoundry
}) {
  const path = url.pathname;

  // Creator Foundry images use the existing private R2 bucket, not billable Cloudflare Images.
  // Keep uploads below the free R2 storage allowance and serve them only to their owner.
  if(path==="/api/creator/images"&&request.method==="GET"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!canAccessCreatorFoundry?.(user))return json({error:"Creator Foundry access required."},403,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    const rows=await env.DB.prepare("SELECT image_id,filename,content_type,status,created_at FROM cloudflare_image_assets WHERE owner_id=? AND image_id LIKE 'r2:%' ORDER BY created_at DESC LIMIT 50").bind(user.id).all();
    return json({images:(rows.results||[]).map(row=>({id:row.image_id,filename:row.filename,content_type:row.content_type,status:row.status,variants:["https://api.ash-fall.com/api/creator/images/"+encodeURIComponent(row.image_id)+"/content"],created_at:row.created_at}))},200,origin);
  }

  if(path==="/api/creator/images/direct-upload"&&request.method==="POST"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!canAccessCreatorFoundry?.(user))return json({error:"Creator Foundry access required."},403,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    if(!env.CREATOR_MEDIA||typeof env.CREATOR_MEDIA.put!=="function")return unavailable(json,origin,"Private Creator Foundry R2 storage");
    if(!await rateLimit(env,request,"creator-image-upload",10,60,user.id))return json({error:"Too many image uploads. Try again shortly."},429,origin);
    let form,file;
    try{form=await request.formData();file=form.get("file");}catch{return json({error:"Choose a valid image file."},400,origin);}
    if(!file||typeof file.arrayBuffer!=="function")return json({error:"Choose an image file."},400,origin);
    const contentType=String(file.type||"").toLowerCase();
    if(!IMAGE_TYPES.has(contentType))return json({error:"Use JPG, PNG, GIF, WebP, or AVIF artwork."},415,origin);
    if(file.size<1||file.size>10*1024*1024)return json({error:"Images must be smaller than 10 MB."},413,origin);
    const usage=await env.DB.prepare("SELECT COALESCE(SUM(CAST(json_extract(variants_json,'$.size_bytes') AS INTEGER)),0) AS bytes FROM cloudflare_image_assets WHERE image_id LIKE 'r2:%' AND status='ready'").first();
    const totalBytes=Number(usage?.bytes||0);
    if(totalBytes+file.size>8*1024*1024*1024)return json({error:"Creator image storage has reached its 8 GB safety cap. No upload was made."},507,origin);
    const id="r2:"+crypto.randomUUID(),filename=safeName(file.name),key="creator-foundry/"+user.id+"/"+id.slice(3);
    try{
      await env.CREATOR_MEDIA.put(key,await file.arrayBuffer(),{httpMetadata:{contentType,cacheControl:"private, max-age=300"},customMetadata:{owner_id:String(user.id),filename}});
      await env.DB.prepare("INSERT INTO cloudflare_image_assets(image_id,owner_id,filename,content_type,status,variants_json,created_at,ready_at) VALUES(?,?,?,?, 'ready', ?, ?, ?)").bind(id,user.id,filename,contentType,JSON.stringify({key,size_bytes:file.size}),new Date().toISOString(),new Date().toISOString()).run();
      await audit?.(env,user,"creator.image.uploaded","r2_creator_image",id,{content_type:contentType,size_bytes:file.size});
      return json({image:{id,filename,content_type:contentType,variants:["https://api.ash-fall.com/api/creator/images/"+encodeURIComponent(id)+"/content"]}},201,origin);
    }catch(error){
      try{await env.CREATOR_MEDIA.delete(key);}catch{}
      console.error("creator_r2_image_upload_failed",String(error));
      return json({error:"Private image storage could not save this artwork."},502,origin);
    }
  }

const creatorImageContent=path.match(/^\/api\/creator\/images\/(r2%3A[a-f0-9-]{36}|r2:[a-f0-9-]{36})\/content$/i);
  if(creatorImageContent&&request.method==="GET"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!canAccessCreatorFoundry?.(user))return json({error:"Creator Foundry access required."},403,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    const imageId=decodeURIComponent(creatorImageContent[1]);
    const row=await env.DB.prepare("SELECT filename,content_type,variants_json FROM cloudflare_image_assets WHERE image_id=? AND owner_id=? AND status='ready'").bind(imageId,user.id).first();
    if(!row)return json({error:"Creator image not found."},404,origin);
    let metadata;try{metadata=JSON.parse(row.variants_json||"{}");}catch{metadata={};}
    if(!metadata.key||!env.CREATOR_MEDIA)return json({error:"Image storage is unavailable."},503,origin);
    const object=await env.CREATOR_MEDIA.get(metadata.key);
    if(!object)return json({error:"Stored image is missing."},404,origin);
    return new Response(object.body,{status:200,headers:{"content-type":row.content_type,"content-length":String(object.size||metadata.size_bytes||0),"cache-control":"private, max-age=300","content-disposition":"inline; filename*=UTF-8''"+encodeURIComponent(row.filename),"access-control-allow-origin":origin,"access-control-allow-credentials":"true","x-content-type-options":"nosniff","vary":"Origin"}});
  }

  // Cloudflare Stream is excluded from the free-only deployment. Preserve old records,
  // but block new uploads and playback so no new metered Stream usage can be created.
  if(path.startsWith("/api/creator/videos")||path==="/api/creator/live"||path==="/api/creator/live/playback"){
    return json({error:"Cloudflare Stream is disabled in Knightfall's free-only media setup. Existing Stream assets were not deleted."},410,origin);
  }

  if (path === "/api/chaosphere/realtime/conversations" && request.method === "GET") {
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    const conversationId=Number(url.searchParams.get("conversation_id"));
    if(!Number.isSafeInteger(conversationId)||conversationId<1)return json({error:"A valid conversation is required."},400,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    const member=await env.DB.prepare("SELECT 1 AS ok FROM conversation_members WHERE conversation_id=? AND user_id=?").bind(conversationId,user.id).first();
    if(!member)return json({error:"Conversation not found."},404,origin);
    const meeting=await env.DB.prepare("SELECT meeting_id,title,created_by,created_at FROM chaosphere_realtime_meetings WHERE conversation_id=? AND status='ACTIVE' ORDER BY created_at DESC LIMIT 1").bind(conversationId).first();
    return json({meeting:meeting?{id:meeting.meeting_id,title:meeting.title,host: Number(meeting.created_by)===Number(user.id)}:null,enabled:!!(realtimeKitToken(env)&&env.REALTIMEKIT_APP_ID)},200,origin);
  }

  if (path === "/api/chaosphere/realtime/meetings" && request.method === "POST") {
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    if(!realtimeKitToken(env)||!env.CLOUDFLARE_ACCOUNT_ID||!env.REALTIMEKIT_APP_ID)return unavailable(json,origin,"Chaosphere voice and video");
    if(!await rateLimit(env,request,"realtime-meeting-create",5,300,user.id))return json({error:"Please wait before creating another call."},429,origin);
    let body;try{body=await request.json()}catch{return json({error:"Invalid meeting request."},400,origin)}
    const conversationId=Number(body?.conversation_id);
    if(!Number.isSafeInteger(conversationId)||conversationId<1)return json({error:"A valid conversation is required."},400,origin);
    const member=await env.DB.prepare("SELECT c.id,c.kind FROM conversations c JOIN conversation_members cm ON cm.conversation_id=c.id WHERE c.id=? AND cm.user_id=?").bind(conversationId,user.id).first();
    if(!member)return json({error:"Conversation not found."},404,origin);
    const title=String(body?.title||"Chaosphere call").trim().slice(0,80)||"Chaosphere call";
    try {
      const meeting=await cfRequest(env,meetingPath(env,""),"POST",{
        title,record_on_start:false,live_stream_on_start:false,persist_chat:false,session_keep_alive_time_in_secs:60
      },realtimeKitToken(env));
      if(!meeting?.id)throw new Error("RealtimeKit did not return a meeting ID.");
      const now=new Date().toISOString();
      await env.DB.prepare("INSERT INTO chaosphere_realtime_meetings(meeting_id,conversation_id,created_by,title,status,created_at) VALUES(?,?,?,?, 'ACTIVE', ?)").bind(meeting.id,conversationId,user.id,title,now).run();
      const authToken=await createParticipant(env,meeting.id,user,"group_call_host");
      await audit?.(env,user,"chaosphere.realtime.meeting_created","realtime_meeting",meeting.id,{conversation_id:conversationId});
      return json({meeting_id:meeting.id,auth_token:authToken,title},201,origin);
    } catch(error) {
      console.error("chaosphere_realtime_create_failed",String(error));
      return json({error:"Could not create the Chaosphere call. Check RealtimeKit configuration and presets."},502,origin);
    }
  }

  const meetingJoin=path.match(/^\/api\/chaosphere\/realtime\/meetings\/([a-f0-9-]{16,64})\/join$/i);
  if(meetingJoin&&request.method==="POST"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    if(!realtimeKitToken(env)||!env.CLOUDFLARE_ACCOUNT_ID||!env.REALTIMEKIT_APP_ID)return unavailable(json,origin,"Chaosphere voice and video");
    const row=await env.DB.prepare("SELECT meeting_id,conversation_id,created_by,status FROM chaosphere_realtime_meetings WHERE meeting_id=?").bind(meetingJoin[1]).first();
    if(!row||row.status!=="ACTIVE")return json({error:"This call is no longer active."},404,origin);
    const member=await env.DB.prepare("SELECT 1 AS ok FROM conversation_members WHERE conversation_id=? AND user_id=?").bind(row.conversation_id,user.id).first();
    if(!member)return json({error:"Conversation membership required."},403,origin);
    try {
      const authToken=await createParticipant(env,row.meeting_id,user,"group_call_participant");
      return json({meeting_id:row.meeting_id,auth_token:authToken,host:Number(row.created_by)===Number(user.id)},200,origin);
    }catch(error){
      console.error("chaosphere_realtime_join_failed",String(error));
      return json({error:"Could not join this Chaosphere call."},502,origin);
    }
  }

  const meetingEnd=path.match(/^\/api\/chaosphere\/realtime\/meetings\/([a-f0-9-]{16,64})\/end$/i);
  if(meetingEnd&&request.method==="POST"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    if(!realtimeKitToken(env)||!env.CLOUDFLARE_ACCOUNT_ID||!env.REALTIMEKIT_APP_ID)return unavailable(json,origin,"Chaosphere voice and video");
    const row=await env.DB.prepare("SELECT meeting_id,created_by,status FROM chaosphere_realtime_meetings WHERE meeting_id=?").bind(meetingEnd[1]).first();
    if(!row||row.status!=="ACTIVE")return json({error:"Call not found."},404,origin);
    if(Number(row.created_by)!==Number(user.id)&&!isLordVader(user))return json({error:"Only the call host or Lord Vader can end this room."},403,origin);
    try {
      await cfRequest(env,meetingPath(env,row.meeting_id),"PATCH",{status:"INACTIVE"},realtimeKitToken(env));
      await env.DB.prepare("UPDATE chaosphere_realtime_meetings SET status='INACTIVE',ended_at=? WHERE meeting_id=? AND status='ACTIVE'").bind(new Date().toISOString(),row.meeting_id).run();
      await audit?.(env,user,"chaosphere.realtime.meeting_ended","realtime_meeting",row.meeting_id,{});
      return json({ok:true},200,origin);
    }catch(error){
      console.error("chaosphere_realtime_end_failed",String(error));
      return json({error:"Could not end the call."},502,origin);
    }
  }

  if(path==="/api/creator/videos"&&request.method==="GET"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!canAccessCreatorFoundry?.(user))return json({error:"Creator Foundry access required."},403,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    const rows=await env.DB.prepare("SELECT video_uid,filename,title,status,created_at FROM cloudflare_stream_videos WHERE owner_id=? ORDER BY created_at DESC LIMIT 50").bind(user.id).all();
    return json({videos:(rows.results||[]).map(row=>({id:row.video_uid,filename:row.filename,title:row.title,status:row.status,created_at:row.created_at}))},200,origin);
  }

  if(path==="/api/creator/videos/direct-upload"&&request.method==="POST"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!canAccessCreatorFoundry?.(user))return json({error:"Creator Foundry access required."},403,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    if(!env.CLOUDFLARE_API_TOKEN||!env.CLOUDFLARE_ACCOUNT_ID)return unavailable(json,origin,"Cloudflare Stream video uploads");
    if(!await rateLimit(env,request,"creator-video-upload",5,300,user.id))return json({error:"Please wait before starting another video upload."},429,origin);
    let body;try{body=await request.json()}catch{return json({error:"Invalid video upload request."},400,origin)}
    const filename=safeName(body?.filename),contentType=String(body?.content_type||"").toLowerCase();
    if(!new Set(["video/mp4","video/webm","video/quicktime","video/x-m4v"]).has(contentType))return json({error:"Use MP4, WebM, or MOV video files."},415,origin);
    const title=String(body?.title||filename).trim().slice(0,120)||filename;
    const maxDurationSeconds=Math.min(3600,Math.max(60,Math.floor(Number(body?.max_duration_seconds)||900)));
    try{
      const result=await cfRequest(env,"/stream/direct_upload","POST",{
        maxDurationSeconds,creator:String(user.id),allowedOrigins:["ash-fall.com","www.ash-fall.com"],
        requireSignedURLs:false,meta:{product:"knightfall-creator-foundry",owner_id:String(user.id),filename,title}
      });
      if(!result?.uid||!result?.uploadURL)throw new Error("Cloudflare Stream returned an incomplete upload session.");
      await env.DB.prepare("INSERT INTO cloudflare_stream_videos(video_uid,owner_id,filename,title,status,created_at) VALUES(?,?,?,?, 'pending', ?)").bind(String(result.uid),user.id,filename,title,new Date().toISOString()).run();
      await audit?.(env,user,"creator.video.upload_started","cloudflare_stream_video",String(result.uid),{content_type:contentType,max_duration_seconds:maxDurationSeconds});
      return json({id:result.uid,upload_url:result.uploadURL,max_duration_seconds:maxDurationSeconds},201,origin);
    }catch(error){
      console.error("cloudflare_stream_direct_upload_failed",String(error));
      return json({error:"Cloudflare Stream could not create the video upload session."},502,origin);
    }
  }

  const creatorVideo=path.match(/^\/api\/creator\/videos\/([a-f0-9]{24,32})$/i);
  if(creatorVideo&&request.method==="GET"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!canAccessCreatorFoundry?.(user))return json({error:"Creator Foundry access required."},403,origin);
    if(!await cloudflareSchemaReady(env))return schemaPending(json,origin);
    if(!env.CLOUDFLARE_API_TOKEN||!env.CLOUDFLARE_ACCOUNT_ID||!env.STREAM_CUSTOMER_CODE)return unavailable(json,origin,"Cloudflare Stream video playback");
    const row=await env.DB.prepare("SELECT video_uid,filename,title,status,created_at FROM cloudflare_stream_videos WHERE video_uid=? AND owner_id=?").bind(creatorVideo[1],user.id).first();
    if(!row)return json({error:"Creator video not found."},404,origin);
    try{
      const result=await cfRequest(env,"/stream/"+encodeURIComponent(row.video_uid));
      const ready=!!(result?.readyToStream||result?.status?.state==="ready");
      if(ready&&row.status!=="ready")await env.DB.prepare("UPDATE cloudflare_stream_videos SET status='ready',ready_at=? WHERE video_uid=? AND owner_id=?").bind(new Date().toISOString(),row.video_uid,user.id).run();
      const base="https://customer-"+env.STREAM_CUSTOMER_CODE+".cloudflarestream.com/"+row.video_uid;
      return json({video:{id:row.video_uid,title:row.title,filename:row.filename,status:ready?"ready":(result?.status?.state||row.status),created_at:row.created_at,player_url:ready?base+"/iframe":null,hls_url:ready?base+"/manifest/video.m3u8":null}},200,origin);
    }catch(error){
      console.error("cloudflare_stream_video_status_failed",String(error));
      return json({error:"Cloudflare Stream could not retrieve this video yet."},502,origin);
    }
  }

  if(path==="/api/creator/live/playback"&&request.method==="GET"){
    if(!env.CLOUDFLARE_API_TOKEN||!env.CLOUDFLARE_ACCOUNT_ID||!env.STREAM_LIVE_INPUT_ID||!env.STREAM_CUSTOMER_CODE)return unavailable(json,origin,"Knightfall live playback");
    if(!await rateLimit(env,request,"creator-live-playback",60,60))return json({error:"Too many playback token requests. Try again shortly."},429,origin);
    try {
      const input=await cfRequest(env,"/stream/live_inputs/"+encodeURIComponent(env.STREAM_LIVE_INPUT_ID));
      if(input?.enabled!==true)return json({enabled:false,recording:input?.recording?.mode||"off"},200,origin);
      const playback=await createStreamPlayback(env);
      return json({enabled:true,player_url:playback.playerUrl,hls_url:playback.hlsUrl,expires_at:playback.expiresAt,recording:input?.recording?.mode||"off"},200,origin);
    }catch(error){
      console.error("knightfall_stream_playback_failed",String(error));
      return json({error:"The Knightfall live broadcast is temporarily unavailable."},502,origin);
    }
  }

  if(path==="/api/creator/live"&&request.method==="GET"){
    const user=await getUser(request,env);
    if(!user)return json({error:"Authentication required."},401,origin);
    if(!isLordVader(user))return json({error:"Only Lord Vader can access the broadcast control panel."},403,origin);
    if(!env.CLOUDFLARE_API_TOKEN||!env.CLOUDFLARE_ACCOUNT_ID||!env.STREAM_LIVE_INPUT_ID||!env.STREAM_CUSTOMER_CODE)return unavailable(json,origin,"Knightfall live broadcast");
    try {
      const input=await cfRequest(env,"/stream/live_inputs/"+encodeURIComponent(env.STREAM_LIVE_INPUT_ID));
      const streamKey=input?.rtmps?.streamKey;
      if(!streamKey)throw new Error("Cloudflare did not return an RTMPS publishing key.");
      const playback=input?.enabled===true?await createStreamPlayback(env):null;
      return json({
        input_id:env.STREAM_LIVE_INPUT_ID,
        rtmps_url:input?.rtmps?.url||"rtmps://live.cloudflare.com:443/live/",
        stream_key:streamKey,
        player_url:playback?.playerUrl||null,
        hls_url:playback?.hlsUrl||null,
        playback_expires_at:playback?.expiresAt||null,
        enabled:input?.enabled===true,
        recording:input?.recording?.mode||"off"
      },200,origin);
    }catch(error){
      console.error("knightfall_stream_config_failed",String(error));
      return json({error:"Could not load the existing Knightfall broadcast input. Check the Worker Stream Read permission."},502,origin);
    }
  }
  return null;
}
