import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

const source=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
const sendStart=source.indexOf('if(conversationMatch&&request.method==="POST"){');
const editStart=source.indexOf('if(messageMatch&&request.method==="PATCH"){',sendStart);
const deleteStart=source.indexOf('if(messageMatch&&request.method==="DELETE"){',editStart);
const reportStart=source.indexOf('if(messageMatch&&request.method==="POST"){',deleteStart);
assert.ok(sendStart>=0&&editStart>sendStart&&deleteStart>editStart&&reportStart>deleteStart);
const send=source.slice(sendStart,editStart);
const edit=source.slice(editStart,deleteStart);
const remove=source.slice(deleteStart,reportStart);

test("message creation rechecks membership in the database write",()=>{
  assert.ok(send.includes('SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM conversation_members WHERE conversation_id=? AND user_id=?) '));
  assert.ok(send.includes('AND (SELECT COUNT(*) FROM message_attachments WHERE conversation_id=? AND uploader_id=? AND message_id IS NULL"+cleanupGuard+" AND id IN ("+ids+"))=? RETURNING id'));
  assert.ok(send.includes('RETURNING id'));
  assert.ok(send.includes("if(!row){"));
  assert.ok(send.includes('return stillMember?json({error:"One or more attachments are invalid or already sent."},400,origin):json({error:"Conversation not found."},404,origin);'));
  assert.ok(send.indexOf("if(!row)")<send.indexOf("currentRecipients"),"a removed sender cannot trigger recipient fanout");
  assert.match(send,/const currentRecipients=await env\.DB\.prepare\("SELECT cm\.user_id,cm\.muted_until,u\.username FROM conversation_members[\s\S]*?cm\.joined_after_message_id<\?/);
  assert.match(send,/\.bind\(conversationId,user\.id,row\.id\)\.all\(\)/,"newly added members cannot receive an event for messages predating their join boundary");
});

test("message edits require current membership and respect join history",()=>{
  assert.match(edit,/JOIN conversation_members cm ON cm\.conversation_id=m\.conversation_id AND cm\.user_id=\?/);
  assert.match(edit,/m\.id>cm\.joined_after_message_id/);
  assert.match(edit,/UPDATE messages SET body=\?,edited_at=\? WHERE id=\? AND sender_id=\? AND deleted_at IS NULL[\s\S]*?EXISTS \(SELECT 1 FROM conversation_members cm/);
  assert.match(edit,/Number\(changed\.meta\?\.changes\|\|0\)!==1/);
});

test("message deletion rechecks ownership and current membership in its write",()=>{
  assert.match(remove,/JOIN conversation_members cm ON cm\.conversation_id=m\.conversation_id AND cm\.user_id=\?/);
  assert.match(remove,/m\.id>cm\.joined_after_message_id/);
  assert.match(remove,/UPDATE messages SET deleted_at=\? WHERE id=\? AND sender_id=\? AND deleted_at IS NULL[\s\S]*?EXISTS \(SELECT 1 FROM conversation_members cm/);
  assert.match(remove,/Number\(changed\.meta\?\.changes\|\|0\)!==1/);
});

test("report creation cannot bypass inbox membership through staff rank",()=>{
  const report=source.slice(reportStart,source.indexOf('if(url.pathname==="/api/messages/conversations/mute"',reportStart));
  assert.ok(report.includes("if(!member||Number(row.id)<=Number(member.joined_after_message_id))"));
  assert.ok(!report.includes("isAdmin(user)"));
});

test("unrestricted message and conversation archive reads are Lord-Vader-only",()=>{
  for(const path of ["/api/admin/messages","/api/admin/conversations"]){
    const start=source.indexOf('if(url.pathname==="'+path+'"&&request.method==="GET")');
    assert.ok(start>=0);
    const route=source.slice(start,source.indexOf("\n",start));
    assert.ok(route.includes("if(!chaosOwner(user))return json"));
    assert.ok(route.indexOf("if(!chaosOwner(user))")<route.indexOf("env.DB.prepare"));
    assert.ok(route.includes('"cache-control":"private, no-store"'));
  }
});

test("non-owner administrator deletion is constrained atomically to open reports",()=>{
  const start=source.indexOf("const adminMessageAction=");
  assert.ok(start>=0);
  const route=source.slice(start,source.indexOf("\n",start));
  assert.ok(route.includes('if(!chaosOwner(user)){if(action!=="delete")return json'));
  assert.ok(route.includes("AND EXISTS (SELECT 1 FROM message_reports r WHERE r.message_id=messages.id AND r.status='open')"));
  assert.ok(route.includes('error:"Reported message not found."'));
  assert.ok(route.indexOf('error:"Reported message not found."')<route.indexOf('SELECT id,deleted_at FROM messages'));
});

test("shared audit log excludes archive details and new search audits omit text",()=>{
  const start=source.indexOf('if(url.pathname==="/api/admin/audit"');
  assert.ok(start>=0);
  const route=source.slice(start,source.indexOf("\n",start));
  assert.ok(route.includes("privateFilter"));
  assert.ok(route.includes("a.action NOT GLOB 'message.*'"));
  assert.ok(route.includes("a.action != 'admin.private_messages.review'"));
  assert.ok(source.includes('"message.archive.search","messages",conversationId||null,{query_present:!!q,limit}'));
});


import {staffCapabilities,canAccessOwnerMailbox} from "../backend/src/staff-capabilities.js";

const roleMatrix=[
  ["member",{role:"member"}],
  ["digital creator",{role:"member",public_title:"Digital Creator"}],
  ["moderator",{role:"moderator"}],
  ["admin",{role:"admin"}],
  ["Inquisitor",{role:"admin",is_inquisitor:1}],
  ["Lord Vader",{role:"god",is_lord_vader:1}],
  ["pending partner",{role:"member",handoff_invited:1}],
  ["suspended God",{role:"god",status:"suspended"}]
];

test("server permission matrix preserves role separation and owner-only powers",()=>{
  const rights=Object.fromEntries(roleMatrix.map(([name,user])=>[name,staffCapabilities({status:"active",...user})]));
  assert.equal(rights.member.can_moderate,false);
  assert.equal(rights.member.can_create,false);
  assert.equal(rights["digital creator"].can_create,true);
  assert.equal(rights["digital creator"].can_moderate,false);
  assert.equal(rights.moderator.can_moderate,true);
  assert.equal(rights.moderator.can_create,false);
  assert.equal(rights.admin.can_admin,true);
  assert.equal(rights.admin.can_eye_of_chaos,true);
  assert.equal(rights.admin.can_eye_of_horus,false);
  assert.equal(rights.admin.can_private_vault,false);
  assert.equal(rights.admin.can_owner_mailbox,false);
  assert.equal(rights.Inquisitor.can_development_lead,true);
  assert.equal(rights.Inquisitor.can_manage_handoff,true);
  assert.equal(rights.admin.can_development_lead,false);
  assert.equal(rights.admin.can_manage_handoff,false);
  assert.equal(rights.Inquisitor.can_read_handoff,true);
  assert.equal(rights.Inquisitor.can_delegate_approval,true);
  assert.equal(rights.Inquisitor.can_eye_of_horus,false);
  assert.equal(rights["pending partner"].can_handoff,true);
  assert.equal(rights["pending partner"].can_read_handoff,false);
  assert.equal(rights["pending partner"].can_development_lead,false);
  assert.equal(rights["pending partner"].can_manage_handoff,false);
  assert.equal(rights["Lord Vader"].can_eye_of_horus,true);
  assert.equal(rights["Lord Vader"].can_private_vault,true);
  assert.equal(rights["Lord Vader"].can_owner_mailbox,true);
  assert.equal(rights["Lord Vader"].can_development_lead,false);
  assert.equal(rights["Lord Vader"].can_manage_handoff,true);
  assert.equal(rights["suspended God"].can_eye_of_horus,false);
});

test("owner mailbox requires the active verified Lord Vader capability, not a display title",()=>{
  assert.equal(canAccessOwnerMailbox({role:"god",status:"active",is_lord_vader:1}),true);
  for(const user of [
    {role:"admin",status:"active"},
    {role:"moderator",status:"active"},
    {role:"member",status:"active",public_title:"Lord Vader"},
    {role:"god",status:"suspended"},
    {role:"god",status:"deleted"}
  ]) assert.equal(canAccessOwnerMailbox(user),false,JSON.stringify(user));
});

test("private archive UI is Lord-Vader-only and does not infer authority from admin status",()=>{
  const page=readFileSync(new URL("../public/messages.html",import.meta.url),"utf8");
  assert.match(page,/admin=me\.user\.staff_access\?\.can_owner_mailbox===true/);
  assert.match(page,/if\(!admin\)return/);
  assert.match(page,/\/api\/admin\/messages/);
  assert.match(page,/\/api\/admin\/conversations/);
});


test("CORS preflight rejects untrusted origins before protected download handlers",()=>{
  const fetchStart=source.indexOf("async fetch(request, env, ctx)");
  const preflight=source.indexOf('if(request.method==="OPTIONS")',fetchStart);
  const archive=source.indexOf("if(url.pathname.startsWith('/api/admin/game-downloads/'))",fetchStart);
  assert.ok(fetchStart>=0&&preflight>fetchStart&&archive>preflight);
  const block=source.slice(preflight,archive);
  assert.match(block,/requestOrigin&&!ALLOWED_ORIGINS\.has\(requestOrigin\)/);
  assert.match(block,/status:403/);
  assert.match(block,/status:204/);
  assert.match(block,/"vary":"Origin"/);
});
