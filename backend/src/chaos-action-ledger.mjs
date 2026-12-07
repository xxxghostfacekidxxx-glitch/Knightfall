// Minimal execution ledger for authenticated Miss Chaos tool calls.
// Stores metadata only: never prompts, arguments, private content or tool payloads.
const TOOL=/^[a-z][a-z0-9_.-]{1,79}$/;
const MODES=new Set(["standard","admin","partner","owner"]);
const safe=(v,n=80)=>String(v??"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,n);
export async function recordToolOutcome(env,{actorId,companionMode="standard",toolName,status="success",resultClass="object",createdAt=new Date().toISOString()}={}){
 const actor=Number(actorId);
 if(!Number.isSafeInteger(actor)||actor<=0||!TOOL.test(toolName||"")||!["success","unavailable","failed"].includes(status))return {recorded:0};
 try{
  const id=crypto.randomUUID();
  const r=await env.DB.prepare("INSERT INTO chaos_action_events(event_id,actor_id,companion_mode,tool_name,status,result_class,created_at) VALUES(?,?,?,?,?,?,?)")
   .bind(id,actor,MODES.has(companionMode)?companionMode:"standard",safe(toolName),status,safe(resultClass,40)||"unknown",safe(createdAt,40)).run();
  await env.DB.prepare("DELETE FROM chaos_action_events WHERE actor_id=? AND event_id NOT IN (SELECT event_id FROM chaos_action_events WHERE actor_id=? ORDER BY created_at DESC,event_id DESC LIMIT 100)").bind(actor,actor).run();
  return {recorded:Number(r.meta?.changes||0)};
 }catch{return {recorded:0,unavailable:true};}
}
export function trackAgentHandlers(env,principal,handlers={}){
 return Object.fromEntries(Object.entries(handlers).map(([toolName,handler])=>[toolName,async(args)=>{
  try{
   const result=await handler(args);
   await recordToolOutcome(env,{actorId:principal?.id,companionMode:principal?.companionMode,toolName,
    status:result?.available===false?"unavailable":"success",
    resultClass:result===null?"null":Array.isArray(result)?"array":typeof result});
   return result;
  }catch(error){
   await recordToolOutcome(env,{actorId:principal?.id,companionMode:principal?.companionMode,toolName,status:"failed",resultClass:"error"});
   throw error;
  }
 }]));
}
