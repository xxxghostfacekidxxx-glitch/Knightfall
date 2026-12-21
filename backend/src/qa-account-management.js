import { staffCapabilities } from "./staff-capabilities.js";

export const QA_FIXTURES = [
  { username:"rogue_leader", display_name:"Rogue Leader", role:"member", tier:"free", bot_slots:5 },
  { username:"ghost_squadron", display_name:"Ghost Squadron", role:"member", tier:"premium", bot_slots:10 },
  { username:"shadow_runner", display_name:"Shadow Runner", role:"member", tier:"creator", bot_slots:null },
  { username:"night_stalker", display_name:"Night Stalker", role:"moderator", tier:"moderator", bot_slots:null },
  { username:"shadow_command", display_name:"Shadow Command", role:"admin", tier:"administrator", bot_slots:null }
];

import { verifyGitHubActionsQaToken } from "./qa-oidc-auth.mjs";

export async function handleQaAccountManagement(request,env,url,{getUser,json,origin,hashPassword,randomToken,audit,verifyWorkflowToken}){
  if(url.pathname==="/api/qa-audit/sessions"){
    if(request.method!=="POST")return json({error:"Method not allowed."},405,origin);
    if(env.QA_ENVIRONMENT!=="true"||!env.DB||!env.SESSIONS)return json({error:"Isolated QA audit broker unavailable."},404,origin);
    const authorization=request.headers.get("Authorization")||"";
    const match=authorization.match(/^Bearer ([A-Za-z0-9._-]{100,12000})$/);
    if(!match)return json({error:"GitHub Actions workload identity required."},401,origin);
    let claims;
    try{
      const verifier=verifyWorkflowToken||verifyGitHubActionsQaToken;
      claims=await verifier(match[1]);
    }catch{
      return json({error:"GitHub Actions workload identity rejected."},403,origin);
    }
    const rows=await env.DB.prepare("SELECT q.username,q.role,u.id,u.status FROM qa_test_accounts q JOIN users u ON u.id=q.user_id ORDER BY q.username").all();
    const accounts=rows.results||[];
    if(accounts.length!==QA_FIXTURES.length)return json({error:"The five approved QA fixtures are not fully provisioned."},503,origin);
    const byName=new Map(accounts.map(row=>[row.username,row]));
    for(const fixture of QA_FIXTURES){
      const account=byName.get(fixture.username);
      if(!account||account.role!==fixture.role||account.status!=="active"||!Number.isInteger(Number(account.id)))return json({error:"QA fixture registry failed its role or status integrity check."},503,origin);
    }
    const ttl=600,sessions={};
    for(const fixture of QA_FIXTURES){
      const account=byName.get(fixture.username),token=randomToken(32);
      await env.SESSIONS.put("session:"+token,JSON.stringify({user_id:Number(account.id),expires_at:Date.now()+ttl*1000}),{expirationTtl:ttl});
      sessions[fixture.username]=token;
    }
    console.info("qa_oidc_sessions_issued",JSON.stringify({repository:claims.repository,workflow_ref:claims.workflow_ref,run_id:claims.run_id||null,fixtures:QA_FIXTURES.length,ttl_seconds:ttl}));
    return json({ok:true,scope:"isolated-qa-fixtures",expires_in_seconds:ttl,sessions},200,origin);
  }

  if(url.pathname==="/api/qa-audit/cleanup"){
    if(request.method!=="POST")return json({error:"Method not allowed."},405,origin);
    if(env.QA_ENVIRONMENT!=="true"||!env.DB||!env.SESSIONS)return json({error:"Isolated QA cleanup unavailable."},404,origin);
    const authorization=request.headers.get("Authorization")||"";
    const match=authorization.match(/^Bearer ([A-Za-z0-9._-]{100,12000})$/);
    if(!match)return json({error:"GitHub Actions workload identity required."},401,origin);
    let claims;
    try{
      const verifier=verifyWorkflowToken||verifyGitHubActionsQaToken;
      claims=await verifier(match[1]);
    }catch{
      return json({error:"GitHub Actions workload identity rejected."},403,origin);
    }
    if(!String(claims.workflow_ref||"").endsWith("/.github/workflows/ownership-audit.yml@refs/heads/main"))return json({error:"Only the trusted ownership audit may clean QA fixtures."},403,origin);
    let body={};try{body=await request.json();}catch{return json({error:"Invalid JSON."},400,origin);}
    const threadId=Number(body.thread_id)||0,categoryId=Number(body.category_id)||0,diaryId=Number(body.diary_id)||0;
    for(const id of [threadId,categoryId,diaryId])if(id!==0&&(!Number.isSafeInteger(id)||id<1))return json({error:"Invalid QA fixture ID."},400,origin);
    const rows=await env.DB.prepare("SELECT q.username,q.role,u.id,u.status FROM qa_test_accounts q JOIN users u ON u.id=q.user_id ORDER BY q.username").all();
    const accounts=rows.results||[],byName=new Map(accounts.map(row=>[row.username,row]));
    if(accounts.length!==QA_FIXTURES.length||QA_FIXTURES.some(fixture=>{const row=byName.get(fixture.username);return !row||row.role!==fixture.role||row.status!=="active";}))return json({error:"Approved QA fixture registry is unavailable."},503,origin);
    const member=byName.get("rogue_leader"),cleaned={posts:0,threads:0,categories:0,diary_entries:0};
    if(threadId||categoryId){
      const candidateIds=new Set();
      if(threadId)candidateIds.add(threadId);
      if(categoryId){
        const candidates=await env.DB.prepare("SELECT id FROM threads WHERE category_id=? AND user_id=? AND title=? AND deleted_at IS NOT NULL").bind(categoryId,member.id,"Ownership audit").all();
        for(const row of candidates.results||[])candidateIds.add(Number(row.id));
      }
      for(const id of candidateIds){
        const thread=await env.DB.prepare("SELECT id,user_id,title,deleted_at FROM threads WHERE id=?").bind(id).first();
        if(thread&&Number(thread.user_id)===Number(member.id)&&thread.title==="Ownership audit"&&thread.deleted_at){
          const deletedPosts=await env.DB.prepare("DELETE FROM posts WHERE thread_id=?").bind(id).run();
          const deleted=await env.DB.prepare("DELETE FROM threads WHERE id=? AND user_id=? AND title=? AND deleted_at IS NOT NULL").bind(id,member.id,"Ownership audit").run();
          cleaned.threads+=Number(deleted.meta?.changes||0);
          cleaned.posts+=Number(deletedPosts.meta?.changes||0);
        }
      }
    }
    if(categoryId){
      const category=await env.DB.prepare("SELECT id,name FROM categories WHERE id=?").bind(categoryId).first();
      if(category&&String(category.name||"").startsWith("Ownership Audit ")){
        const remaining=await env.DB.prepare("SELECT COUNT(*) AS count FROM threads WHERE category_id=?").bind(categoryId).first();
        if(Number(remaining?.count||0)===0){
          const deleted=await env.DB.prepare("DELETE FROM categories WHERE id=? AND name=?").bind(categoryId,category.name).run();
          cleaned.categories=Number(deleted.meta?.changes||0);
        }
      }
    }
    if(diaryId){
      const diary=await env.DB.prepare("SELECT id,user_id,title,deleted_at FROM die_ary_entries WHERE id=?").bind(diaryId).first();
      if(diary&&Number(diary.user_id)===Number(member.id)&&String(diary.title||"").startsWith("Ownership audit ")&&diary.deleted_at){
        const deleted=await env.DB.prepare("DELETE FROM die_ary_entries WHERE id=? AND user_id=? AND title=? AND deleted_at IS NOT NULL").bind(diaryId,member.id,diary.title).run();
        cleaned.diary_entries=Number(deleted.meta?.changes||0);
      }
    }
    console.info("qa_oidc_cleanup",JSON.stringify({workflow_ref:claims.workflow_ref,cleaned}));
    return json({ok:true,scope:"isolated-qa-fixtures",cleaned},200,origin);
  }
  if(url.pathname.startsWith("/api/admin/qa-sessions")){
    if(!(request.headers.get("Cookie")||"").split(";").some(part=>part.trim().startsWith("knightfall_session=")))return json({error:"A fresh Knightfall browser session is required to manage QA agent sessions."},401,origin);
    const actor=await getUser(request,env);
    if(!actor)return json({error:"Sign in required."},401,origin);
    if(!staffCapabilities(actor).can_manage_qa_accounts)return json({error:"Only active Lord Vader or the verified Inquisitor may manage QA agent sessions."},403,origin);
    if(!env.SESSIONS)return json({error:"Session storage is unavailable."},503,origin);
    if(url.pathname==="/api/admin/qa-sessions"&&request.method==="POST"){
      let body={};try{body=await request.json();}catch{return json({error:"Invalid JSON."},400,origin);}
      const label=typeof body.label==="string"?body.label.trim().slice(0,80):"Knightfall QA Agent";
      const ttl=Math.max(900,Math.min(14400,Number(body.expires_in_seconds)||3600));
      const id=randomToken(12),token=randomToken(32),now=Date.now(),expiresAt=now+ttl*1000;
      const record={user_id:actor.id,actor_username:actor.username,session_id:id,scope:"qa:accounts",created_at:new Date(now).toISOString(),expires_at:expiresAt,label};
      await env.SESSIONS.put("qa-agent-session:"+token,JSON.stringify(record),{expirationTtl:ttl});
      await env.SESSIONS.put("qa-agent-session-meta:"+id,JSON.stringify({...record,token_key:"qa-agent-session:"+token}),{expirationTtl:ttl});
      await audit?.(env,actor,"qa.agent_session.created","qa_agent_session",null,{session_id:id,label,expires_at:new Date(expiresAt).toISOString(),scope:"qa:accounts"});
      return json({ok:true,session:{id,label,actor:actor.username,scope:"qa:accounts",created_at:record.created_at,expires_at:new Date(expiresAt).toISOString(),expires_in_seconds:ttl},access_token:token,usage:{authorization:"Bearer <access_token>",base_url:"https://api.ash-fall.com",allowed_routes:["/api/admin/qa-accounts","/api/admin/qa-accounts/*"],note:"The token is shown once. Store it in the GPT Action authentication secret field; never paste it into chat."}},201,origin);
    }
    if(url.pathname==="/api/admin/qa-sessions"&&request.method==="GET"){
      const listed=await env.SESSIONS.list({prefix:"qa-agent-session-meta:",limit:100}),sessions=[];
      for(const key of listed.keys||[]){const item=await env.SESSIONS.get(key.name,"json");if(item&&item.user_id===actor.id)sessions.push({id:item.session_id,label:item.label,actor:item.actor_username,scope:item.scope,created_at:item.created_at,expires_at:new Date(item.expires_at).toISOString()});}
      return json({sessions},200,origin);
    }
    const revoke=url.pathname.match(/^\/api\/admin\/qa-sessions\/([a-f0-9]{24})$/);
    if(revoke&&request.method==="DELETE"){
      const key="qa-agent-session-meta:"+revoke[1],meta=await env.SESSIONS.get(key,"json");
      if(!meta||meta.user_id!==actor.id)return json({error:"QA agent session not found."},404,origin);
      await env.SESSIONS.delete(meta.token_key);await env.SESSIONS.delete(key);
      await audit?.(env,actor,"qa.agent_session.revoked","qa_agent_session",null,{session_id:revoke[1]});
      return json({ok:true,revoked:revoke[1]},200,origin);
    }
    return json({error:"Method not allowed."},405,origin);
  }
  if(!url.pathname.startsWith("/api/admin/qa-accounts"))return null;
  const actor=await getUser(request,env);
  if(!actor)return json({error:"Sign in required."},401,origin);
  if(!staffCapabilities(actor).can_manage_qa_accounts)return json({error:"Only active Lord Vader or the verified Inquisitor may manage QA accounts."},403,origin);
  // Production uses the dedicated QA_DB binding. The isolated QA Worker binds
  // that same QA database as DB, and may use it only with an explicit QA_ENVIRONMENT flag.
  const db=env.QA_DB||(env.QA_ENVIRONMENT==="true"?env.DB:null);
  if(!db)return json({error:"Isolated QA database is not connected."},503,origin);
  if(url.pathname==="/api/admin/qa-accounts/console"&&request.method==="GET"){
    const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Knightfall QA Accounts</title><style>
    :root{color-scheme:dark;font-family:system-ui,sans-serif;background:#111018;color:#eee4d5}body{max-width:900px;margin:0 auto;padding:24px}h1{color:#e7b878}.panel{border:1px solid #57465e;border-radius:12px;padding:18px;margin:18px 0;background:#1b1722}button{border:1px solid #a77b48;background:#332536;color:#fff;padding:10px 14px;border-radius:8px;margin:4px;cursor:pointer}button:disabled{opacity:.5;cursor:wait}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid #44384a}small{display:block;color:#c3b4c5}textarea{width:100%;min-height:150px;background:#100e15;color:#fff;border:1px solid #66546b;padding:12px;box-sizing:border-box}#status{padding:10px 0;color:#d9c6a9}.muted{color:#b9aebe}
    </style></head><body><p class="muted">KNIGHTFALL / RESTRICTED STAGING</p><h1>QA Account Command</h1><p>Access is restricted to active Lord Vader and verified Inquisitors. These fixtures live in the isolated QA database. Public email verification remains unchanged.</p><div id="status" role="status" aria-live="polite">Loading QA account registry…</div><section class="panel"><button id="create">Create all five approved QA accounts</button><div id="accounts"></div></section><section class="panel"><h2>One-time credentials</h2><p class="muted">Passwords are shown only once after creation or reset. They are stored as hashes and cannot be retrieved later.</p><textarea id="credentials" readonly autocomplete="off" spellcheck="false" placeholder="No credentials generated in this session."></textarea><button id="copy" disabled>Copy credentials</button></section><section class="panel"><h2>GPT agent sessions</h2><p class="muted">Create a short-lived QA-only bearer session for this signed-in Lord Vader or Inquisitor identity. Copy it directly into the GPT Action authentication secret field. Never paste it into a chat.</p><label for="sessionLabel">Session label</label><input id="sessionLabel" maxlength="80" value="Knightfall QA GPT" style="display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:10px;background:#100e15;color:#fff;border:1px solid #66546b"><label for="sessionTtl">Expires after</label><select id="sessionTtl" style="display:block;margin:8px 0;padding:10px;background:#100e15;color:#fff"><option value="3600">1 hour</option><option value="7200">2 hours</option><option value="14400">4 hours (maximum)</option><option value="1800">30 minutes</option></select><button id="createSession">Create GPT session</button><textarea id="sessionToken" readonly autocomplete="off" spellcheck="false" placeholder="A new bearer token will appear here once."></textarea><button id="copySession" disabled>Copy bearer token</button><h3>Active sessions</h3><div id="sessionList" class="muted">Loading session list…</div></section><script>
    const $=id=>document.getElementById(id),api=async(path,method="GET",body)=>{const r=await fetch(path,{method,credentials:"same-origin",cache:"no-store",headers:{"content-type":"application/json"},...(body===undefined?{}:{body:JSON.stringify(body)})});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Request failed ("+r.status+").");return d};
    function credentials(rows){$("credentials").value=rows.map(x=>x.username+"\\t"+x.password).join("\\n");$("copy").disabled=!rows.length}
    function render(rows){const host=$("accounts");host.replaceChildren();$("create").hidden=rows.length>0;if(!rows.length){const p=document.createElement("p");p.textContent="No QA accounts exist yet. Create the five approved fixtures in one atomic operation.";host.append(p);return}const table=document.createElement("table"),head=document.createElement("tr");for(const label of ["Account","Role","Tier","Status","Actions"]){const th=document.createElement("th");th.textContent=label;head.append(th)}const thead=document.createElement("thead");thead.append(head);const tbody=document.createElement("tbody");for(const a of rows){const tr=document.createElement("tr");for(const value of [a.display_name+" @"+a.username,a.role,a.tier,a.status]){const td=document.createElement("td");td.textContent=value;tr.append(td)}const actions=document.createElement("td"),reset=document.createElement("button"),toggle=document.createElement("button");reset.textContent="Reset password";reset.onclick=async()=>{if(!confirm("Reset "+a.username+"'s password?"))return;try{const d=await api("/api/admin/qa-accounts/"+a.id+"/reset-password","POST",{});credentials([{username:d.username,password:d.password}]);$("status").textContent="Password reset. Save the one-time credential below."}catch(e){$("status").textContent=e.message}};toggle.textContent=a.status==="active"?"Suspend":"Reactivate";toggle.onclick=async()=>{const status=a.status==="active"?"suspended":"active";if(!confirm(status+" "+a.username+"?"))return;try{await api("/api/admin/qa-accounts/"+a.id+"/status","POST",{status});await load()}catch(e){$("status").textContent=e.message}};actions.append(reset,toggle);tr.append(actions);tbody.append(tr)}table.append(thead,tbody);host.append(table)}
    async function load(){const d=await api("/api/admin/qa-accounts");render(d.accounts||[]);$("status").textContent=(d.accounts||[]).length+" isolated QA accounts provisioned."}
    $("create").onclick=async()=>{if(!confirm("Create all five approved QA accounts in the isolated staging database?"))return;$("create").disabled=true;try{const d=await api("/api/admin/qa-accounts/provision","POST",{});credentials(d.accounts||[]);$("status").textContent="Five QA accounts created. Save the one-time passwords below.";await load()}catch(e){$("status").textContent=e.message}finally{$("create").disabled=false}};
    $("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("credentials").value);$("status").textContent="One-time credentials copied."}catch{$("status").textContent="Clipboard unavailable. Select and copy the credential text manually."}};
    async function loadSessions(){const d=await api("/api/admin/qa-sessions");const host=$("sessionList");host.replaceChildren();if(!(d.sessions||[]).length){host.textContent="No active GPT sessions.";return}for(const s of d.sessions){const row=document.createElement("div");row.style.cssText="display:flex;justify-content:space-between;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #44384a";const label=document.createElement("span");label.textContent=s.label+" · "+s.actor+" · expires "+new Date(s.expires_at).toLocaleString();const revoke=document.createElement("button");revoke.textContent="Revoke";revoke.onclick=async()=>{if(!confirm("Revoke this GPT session?"))return;try{await api("/api/admin/qa-sessions/"+s.id,"DELETE");await loadSessions();$("status").textContent="GPT session revoked."}catch(e){$("status").textContent=e.message}};row.append(label,revoke);host.append(row)}}
    $("createSession").onclick=async()=>{$("createSession").disabled=true;try{const d=await api("/api/admin/qa-sessions","POST",{label:$("sessionLabel").value,expires_in_seconds:Number($("sessionTtl").value)});$("sessionToken").value=d.access_token;$("copySession").disabled=false;$("status").textContent="Session created. Copy the token now; it will not be shown again.";await loadSessions()}catch(e){$("status").textContent=e.message}finally{$("createSession").disabled=false}};
    $("copySession").onclick=async()=>{try{await navigator.clipboard.writeText($("sessionToken").value);$("status").textContent="Bearer token copied. Paste it only into the GPT Action authentication secret field."}catch{$("status").textContent="Clipboard unavailable. Select and copy the token manually."}};
    loadSessions().catch(e=>{$("sessionList").textContent=e.message});
    load().catch(e=>{$("status").textContent=e.message;$("create").hidden=true});
    </script></body></html>`;
    return new Response(page,{status:200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"private, no-store","content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'","x-content-type-options":"nosniff"}});
  }
  if(url.pathname==="/api/admin/qa-accounts"&&request.method==="GET"){
    const rows=await db.prepare("SELECT q.username,q.display_name,q.role,q.tier,q.created_at,u.id,u.status FROM qa_test_accounts q JOIN users u ON u.id=q.user_id ORDER BY q.id").all();
    return json({accounts:rows.results||[],credentials_available:false},200,origin);
  }
  if(url.pathname==="/api/admin/qa-accounts/provision"&&request.method==="POST"){
    const existing=await db.prepare("SELECT COUNT(*) AS total FROM qa_test_accounts").first();
    if(Number(existing?.total||0)>0)return json({error:"QA fixtures already exist. Use individual reset or status actions; bulk provisioning never rotates existing credentials.",already_provisioned:true},409,origin);
    for(const fixture of QA_FIXTURES){
      const collision=await db.prepare("SELECT id FROM users WHERE username=? OR email=?").bind(fixture.username,fixture.username+"@qa.knightfall.invalid").first();
      if(collision)return json({error:"A QA fixture username or reserved QA email is already occupied. No accounts were created.",conflict:fixture.username},409,origin);
    }
    const now=new Date().toISOString(),credentials=[],statements=[];
    for(const fixture of QA_FIXTURES){
      const password=randomToken(24),passwordHash=await hashPassword(password);
      const email=fixture.username+"@qa.knightfall.invalid";
      statements.push(db.prepare("INSERT INTO users(username,email,password_hash,display_name,role,status,created_at,updated_at) VALUES(?,?,?,?,?,'active',?,?)").bind(fixture.username,email,passwordHash,fixture.display_name,fixture.role,now,now));
      if(fixture.tier==="premium")statements.push(db.prepare("INSERT INTO member_premium_memberships(user_id,status,expires_at,updated_at) SELECT id,'active',NULL,? FROM users WHERE username=?").bind(now,fixture.username));
      if(fixture.tier==="creator")statements.push(db.prepare("INSERT INTO member_bot_creator_privileges(user_id,title,unlimited_slots,advanced_builder,granted_at) SELECT id,'Digital Creator',1,1,? FROM users WHERE username=?").bind(now,fixture.username));
      statements.push(db.prepare("INSERT INTO qa_test_accounts(user_id,username,display_name,role,tier,created_by,created_at) SELECT id,?,?,?,?,?,? FROM users WHERE username=?").bind(fixture.username,fixture.display_name,fixture.role,fixture.tier,actor.id,now,fixture.username));
      credentials.push({username:fixture.username,display_name:fixture.display_name,password,role:fixture.role,tier:fixture.tier,bot_slots:fixture.bot_slots});
    }
    await db.batch(statements);
    await audit?.(env,actor,"qa.accounts.provision","qa_test_accounts",null,{count:credentials.length,usernames:credentials.map(x=>x.username)});
    return json({ok:true,one_time_credentials:true,accounts:credentials,warning:"Save these passwords now. They are not stored in plaintext and cannot be retrieved again."},201,origin);
  }
  const match=url.pathname.match(/^\/api\/admin\/qa-accounts\/(\d+)\/(status|reset-password)$/);
  if(match&&request.method==="POST"){
    const id=Number(match[1]),action=match[2];
    const target=await db.prepare("SELECT q.user_id,q.username,u.status FROM qa_test_accounts q JOIN users u ON u.id=q.user_id WHERE q.user_id=?").bind(id).first();
    if(!target)return json({error:"QA account not found."},404,origin);
    if(action==="status"){
      let body;try{body=await request.json();}catch{return json({error:"Invalid JSON."},400,origin);}
      if(!["active","suspended"].includes(body?.status))return json({error:"Status must be active or suspended."},400,origin);
      await db.prepare("UPDATE users SET status=?,updated_at=? WHERE id=?").bind(body.status,new Date().toISOString(),id).run();
      await audit?.(env,actor,"qa.account.status","qa_test_account",id,{status:body.status});
      return json({ok:true,username:target.username,status:body.status},200,origin);
    }
    const password=randomToken(24),passwordHash=await hashPassword(password),now=new Date().toISOString();
    await db.prepare("UPDATE users SET password_hash=?,updated_at=? WHERE id=?").bind(passwordHash,now,id).run();
    await audit?.(env,actor,"qa.account.password_reset","qa_test_account",id,{username:target.username});
    return json({ok:true,username:target.username,password,one_time:true},200,origin);
  }
  return json({error:"Method not allowed."},405,origin);
}
