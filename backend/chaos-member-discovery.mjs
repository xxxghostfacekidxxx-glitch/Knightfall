/**
 * Conservative member lookup for Miss Chaos. Public profiles only.
 * Never returns private/friends-only accounts, IDs, presence, email or relationship data.
 */
export async function searchPublicMembers(env,input={},principal){
 if(!principal?.id)throw new Error("Sign in to discover members.");
 const query=String(input.query||"").trim().slice(0,80);
 if(query.length<2)throw new Error("Enter two to eighty characters to search public member profiles.");
 const escaped=query.replace(/[\\%_]/g,"\\$&");
 const like="%"+escaped+"%";
 const limit=Math.max(1,Math.min(8,Number.isInteger(input.limit)?input.limit:6));
 const {results=[]}=await env.DB.prepare(
  "SELECT u.username,u.display_name,u.bio,u.avatar_url FROM users u "+
  "WHERE u.status='active' AND u.profile_visibility='public' "+
  "AND u.id<>? "+
  "AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_id=? AND b.blocked_id=u.id) OR (b.blocker_id=u.id AND b.blocked_id=?)) "+
  "AND (u.username LIKE ? ESCAPE '\\\\' OR COALESCE(u.display_name,'') LIKE ? ESCAPE '\\\\' OR COALESCE(u.bio,'') LIKE ? ESCAPE '\\\\') "+
  "ORDER BY u.created_at DESC LIMIT ?"
 ).bind(principal.id,principal.id,principal.id,like,like,like,limit).all();
 return {source:"Knightfall public member directory",read_only:true,results:results.map(row=>({
  username:String(row.username||"").slice(0,24),
  display_name:String(row.display_name||row.username||"").slice(0,80),
  bio:String(row.bio||"").slice(0,280),
  avatar_url:typeof row.avatar_url==="string"&&row.avatar_url.startsWith("/")&&!row.avatar_url.startsWith("//")?row.avatar_url.slice(0,320):null,
  profile_url:"/profile.html?username="+encodeURIComponent(String(row.username||""))
 })),limit,note:"Only active public profiles are included. Friends-only and private profiles, blocked relationships, presence and private account data are excluded. Open a profile to view its current visibility-controlled details."};
}
