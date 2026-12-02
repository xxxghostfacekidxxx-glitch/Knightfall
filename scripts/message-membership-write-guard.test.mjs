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
  assert.match(send,/INSERT INTO messages[\s\S]*?SELECT \?,\?,\?,\? WHERE EXISTS \(SELECT 1 FROM conversation_members WHERE conversation_id=\? AND user_id=\?\) RETURNING id/);
  assert.match(send,/if\(!row\)return json\(\{error:"Conversation not found\."\},404,origin\)/);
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

test("unrestricted message and conversation archive reads are Osiris-only",()=>{
  for(const path of ["/api/admin/messages","/api/admin/conversations"]){
    const start=source.indexOf('if(url.pathname==="'+path+'"&&request.method==="GET")');
    assert.ok(start>=0);
    const route=source.slice(start,source.indexOf("\n",start));
    assert.ok(route.includes('if(user?.role!=="god")return json'));
    assert.ok(route.indexOf('if(user?.role!=="god")')<route.indexOf("env.DB.prepare"));
    assert.ok(route.includes('"cache-control":"private, no-store"'));
  }
});

test("non-owner administrator deletion is constrained atomically to open reports",()=>{
  const start=source.indexOf("const adminMessageAction=");
  assert.ok(start>=0);
  const route=source.slice(start,source.indexOf("\n",start));
  assert.ok(route.includes('if(user.role!=="god"){if(action!=="delete")return json'));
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
