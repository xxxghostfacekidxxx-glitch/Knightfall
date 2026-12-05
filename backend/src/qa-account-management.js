import { staffCapabilities } from "./staff-capabilities.js";

export const QA_FIXTURES = [
  { username:"rogue_leader", display_name:"Rogue Leader", role:"member", tier:"free", bot_slots:5 },
  { username:"ghost_squadron", display_name:"Ghost Squadron", role:"member", tier:"premium", bot_slots:10 },
  { username:"shadow_runner", display_name:"Shadow Runner", role:"member", tier:"creator", bot_slots:null },
  { username:"night_stalker", display_name:"Night Stalker", role:"moderator", tier:"moderator", bot_slots:null },
  { username:"shadow_command", display_name:"Shadow Command", role:"admin", tier:"administrator", bot_slots:null }
];

export async function handleQaAccountManagement(request,env,url,{getUser,json,origin,hashPassword,randomToken,audit}){
  if(!url.pathname.startsWith("/api/admin/qa-accounts"))return null;
  const actor=await getUser(request,env);
  if(!actor)return json({error:"Sign in required."},401,origin);
  if(!staffCapabilities(actor).can_manage_qa_accounts)return json({error:"Only active Osiris or verified Isis may manage QA accounts."},403,origin);
  if(!env.QA_DB)return json({error:"Isolated QA database is not connected."},503,origin);
  const db=env.QA_DB;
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
