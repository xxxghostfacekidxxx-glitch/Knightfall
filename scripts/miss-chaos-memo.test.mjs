import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const nav=read('public/nav.js'),presence=read('public/miss-chaos-presence.js'),dock=read('public/miss-chaos-dock.js');
const style=read('public/miss-chaos-presence.css'),memo=read('public/memo-pad.js'),page=read('public/memo-pad.html');
const styleBridge=/@import url\("https:\/\/cdn\.jsdelivr\.net\/gh\/xxxghostfacekidxxx-glitch\/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/miss-chaos-presence\.css"\)/.test(style);
const backend=read('backend/src/index.js'),handler=read('backend/src/member-memos.js'),migration=read('backend/migrations/0110_member_memos.sql');
const comms=read('public/memo-communications.js'),mail=read('backend/src/member-memo-mail.js'),mailMigration=read('backend/migrations/0111_member_memo_mail.sql');
test('member Memo Pad remains standalone while the public Miss Chaos dock mounts across Knightfall',()=>{
 for(const script of [nav,presence,dock,memo,handler,comms,mail])assert.doesNotThrow(()=>new Script(script.replace(/^export /gm,'')), 'script parser');
 // A dated cache key is required; its exact date must not break unrelated deploys.
 assert.match(nav,/miss-chaos-presence\.js/);
 assert.match(nav,/samantha-chaos\.html/);
 assert.doesNotMatch(nav,/mountMissChaos/);
 assert.match(presence,/id="mc-memo-toggle"/);
 assert.match(presence,/id="mc-memo-panel"/);
 assert.match(presence,/id="mc-quick-memo"/);
 assert.match(presence,/void openMemo\(\)/);
 assert.match(presence,/document.readyState === "loading"/);
 assert.doesNotMatch(nav,/DOMContentLoaded", mountMissChaos/);
 assert.match(presence,/id="mc-move"/);
 assert.match(presence,/id="mc-minimize"/);
 assert.match(presence,/id="mc-restore"/);
 assert.match(presence,/window\.KnightfallMemoPad\.mount/);
 assert.match(presence,/miss-chaos-dock\.js\?v=\d{8}-[a-z0-9-]+/);
 assert.match(page,/id="memo-pad-app"/);
 assert.match(page,/memo-pad\.js\?v=\d{8}-[a-z0-9-]+/);
});
test('dock has four corners, automatic control avoidance, minimize, and fullscreen safety',()=>{
 assert.match(dock,/options=\['br','bl','tl','tr'\]/);
 assert.match(dock,/function overlap\(a,b\)/);
 assert.ok(dock.includes('textarea,h1,h2,h3'));
 assert.ok(dock.includes('document.createRange'));
 assert.match(dock,/const obstacleSelector='a\[href\],button,input,select,textarea/);
 assert.match(dock,/querySelectorAll\(obstacleSelector\)/);
 assert.match(dock,/function score\(position,width,height,blocked\)/);
 assert.match(dock,/function occupiedSize\(dock\)/);
 assert.match(dock,/#kf-chat-heads,\.kf-chat-panel,\.kf-chat-head-row/);
 assert.match(dock,/document\.addEventListener\('click',schedule,true\)/);
 assert.doesNotMatch(dock,/if\(activePanel\(\)\)return/);
 assert.match(dock,/root\.dataset\.minimized='true'/);
 assert.match(dock,/window\.addEventListener\(event,schedule/);
 assert.match(dock,/fullscreenchange/);
 assert.ok(dock.includes('kf:miss-chaos:compact'));
 assert.match(dock,/let initiallyMinimized=false/);
 assert.match(dock,/visible-recovery-v1/);
 assert.match(dock,/syncFullscreenDock/);
 assert.doesNotMatch(dock,/root\.hidden=!!document\.fullscreenElement/);
 if(styleBridge)assert.match(style,/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/miss-chaos-presence\.css/);
 else {
  assert.match(style,/\[data-dock="bl"\]/);
  assert.match(style,/\[data-dock="tl"\]/);
  assert.match(style,/\[data-dock="tr"\]/);
  assert.match(style,/\[data-minimized="true"\]/);
  assert.match(style,/pointer-events:none/);
  assert.match(style,/#mc-memo-panel/);
 }
 assert.doesNotMatch(presence,/IntersectionObserver/, 'obsolete footer-only workaround must be removed');
});
test('notes remain account-owned and never trigger a message on autosave',()=>{
 assert.match(backend,/handleMemberMemos/);
 assert.match(migration,/CREATE TABLE IF NOT EXISTS member_memos/);
 assert.match(migration,/user_id INTEGER NOT NULL REFERENCES users\(id\) ON DELETE CASCADE/);
 assert.match(handler,/WHERE user_id=\?/);
 assert.match(handler,/WHERE id=\? AND user_id=\?/);
 assert.match(handler,/memo-write/);
 assert.match(handler,/rateLimit/);
 assert.match(memo,/const api=async/);
 assert.match(memo,/void commit\(\)/);
 assert.match(memo,/credentials:'include'/);
 assert.match(memo,/\.textContent=/);
 assert.doesNotMatch(memo,/\.innerHTML\s*=/);
 const save=memo.slice(memo.indexOf('async function commit()'),memo.indexOf('function scheduleSave()'));
 assert.doesNotMatch(save,/\/api\/messages\//);
});
test('publish routes copy only through authenticated, explicit journal and shared handoff actions',()=>{
 assert.match(memo,/\/api\/die-ary\/entries/);
 assert.match(memo,/\/api\/ai-handoff\/tasks/);
 assert.match(memo,/\/api\/ai-handoff\/notes/);
 assert.match(memo,/if\(dirty&&!await commit\(\)\)return/);
 assert.match(memo,/destination!==\'journal\'&&!confirm/);
 assert.match(memo,/Memo was not published/);
 assert.match(memo,/Your original is safe/);
 assert.match(memo,/memo-publish-box/);
});

test('quick send requires a saved memo, member selection and separate Memo Mail delivery',()=>{
 assert.match(memo,/\/api\/discover\?q=/);
 assert.match(memo,/\/api\/memo-mail/);
 assert.match(memo,/JSON\.stringify\(\{memo_id:selected,username:name\}\)/);
 assert.match(memo,/if\(!recipient\|\|!isSignedIn\|\|saving\)return/);
 assert.match(memo,/if\(dirty&&!await commit\(\)\)return/);
 assert.match(memo,/inboxLink\.href='\/memo-pad\.html\?tab=inbox&box=sent'/);
 assert.match(memo,/Your original is still saved privately/);
 assert.doesNotMatch(memo,/await api\('\/api\/messages\/conversations/);
});
test('memo markup and Worker routing are one-to-one and escaped',()=>{
 const ids=[...page.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 assert.match(backend,/url\.pathname==="\x2fapi\x2fmemos"/);
 assert.match(backend,/getUser:requireUser/);
 assert.match(handler,/Number\.isSafeInteger\(id\)/);
 assert.match(handler,/title\.length>100\|\|body\.length>4000/);
 if(styleBridge)assert.match(style,/miss-chaos-presence\.css/);else assert.match(style,/#miss-chaos-presence \[hidden\]\{display:none!important\}/);
});

test('live chat and memo mail use separate routes, tabs and storage',()=>{
 assert.match(mailMigration,/CREATE TABLE IF NOT EXISTS member_memo_mail/);
 assert.match(mailMigration,/sender_id INTEGER NOT NULL/);
 assert.match(mailMigration,/recipient_id INTEGER NOT NULL/);
 assert.match(backend,/handleMemberMemoMail/);
 assert.match(mail,/member_memo_mail/);
 assert.match(mail,/FROM member_memos WHERE id=\? AND user_id=\?/);
 assert.match(mail,/FROM user_blocks/);
 assert.match(mail,/createNotification/);
 assert.match(page,/memo-communications\.js\?v=20261205-auth-reuse1/);
 assert.match(page,/memo-communications\.js\?v=20261205-auth-reuse1/);
 assert.match(comms,/memo-tabs/);
 for(const tab of ['notes','inbox','chat'])assert.match(comms,new RegExp("\\['"+tab+"','"));
 assert.match(comms,/\/api\/memo-mail\?box=/);
 assert.match(comms,/\/api\/memo-mail\/'\+item\.id\+'\/read/);
 assert.match(comms,/\/api\/messages\/conversations/);
 assert.match(comms,/function scheduleChatPoll\(\)[\s\S]*?chatTimer=setTimeout\(/);
 assert.match(comms,/One-shot timers avoid waking every mounted memo app forever/);
 assert.match(comms,/5000\)/);
 assert.doesNotMatch(comms,/innerHTML\s*=/);
});
