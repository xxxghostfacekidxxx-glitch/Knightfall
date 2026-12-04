import {revokeSessionsForUser} from "./session-revocation.js";

const validUserId=value=>Number.isSafeInteger(Number(value))&&Number(value)>0;

export async function revokeAccountAccess(db,sessions,userId){
 if(!validUserId(userId))throw new TypeError("A valid account user ID is required");
 const id=Number(userId),now=new Date().toISOString();
 // This state change makes every authenticated request fail closed immediately.
 // The request remains resumable: repeating the in-progress action safely retries cleanup.
 const suspended=await db.prepare("UPDATE users SET status='deletion_pending',updated_at=? WHERE id=? AND status='active'").bind(now,id).run();
 const sessionsRevoked=await revokeSessionsForUser(sessions,id);
 const [push,bridge]=await Promise.all([
  db.prepare("DELETE FROM push_subscriptions WHERE user_id=?").bind(id).run(),
  db.prepare("UPDATE ai_handoff_bridge_keys SET revoked_at=CURRENT_TIMESTAMP WHERE user_id=? AND revoked_at IS NULL").bind(id).run()
 ]);
 return {
  account_locked:Number(suspended.meta?.changes||0)===1,
  sessions_revoked:sessionsRevoked,
  push_subscriptions_removed:Number(push.meta?.changes||0),
  ai_bridge_keys_revoked:Number(bridge.meta?.changes||0)
 };
}

export async function restoreAccountAccess(db,userId){
 if(!validUserId(userId))throw new TypeError("A valid account user ID is required");
 const result=await db.prepare("UPDATE users SET status='active',updated_at=? WHERE id=? AND status='deletion_pending'").bind(new Date().toISOString(),Number(userId)).run();
 return Number(result.meta?.changes||0)===1;
}
