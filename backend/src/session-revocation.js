// Revoke every active member session, not just the first KV listing page.
// Cloudflare KV list() is paginated; silently stopping after its first page can
// leave older sessions valid after a password reset.
export async function revokeSessionsForUser(kv,userId){
  if(!kv||typeof kv.list!=="function"||typeof kv.get!=="function"||typeof kv.delete!=="function"){
    throw new TypeError("A readable and writable session KV namespace is required");
  }
  const target=String(userId);
  let cursor;
  let deleted=0;
  do{
    const page=await kv.list({prefix:"session:",limit:1000,...(cursor?{cursor}:{})});
    const matches=[];
    for(const key of page.keys||[]){
      const session=await kv.get(key.name,"json");
      if(session&&String(session.user_id)===target)matches.push(key.name);
    }
    // Keep deletion concurrency bounded instead of launching an unbounded
    // promise fan-out for accounts with a large number of sessions.
    for(let offset=0;offset<matches.length;offset+=50){
      const batch=matches.slice(offset,offset+50);
      await Promise.all(batch.map(name=>kv.delete(name)));
      deleted+=batch.length;
    }
    cursor=page.list_complete?undefined:page.cursor;
    if(!page.list_complete&&!cursor)throw new Error("Session KV pagination returned no continuation cursor");
  }while(cursor);
  return deleted;
}
