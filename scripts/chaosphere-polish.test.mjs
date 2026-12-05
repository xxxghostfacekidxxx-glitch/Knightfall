import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";

const source=file=>readFileSync(new URL("../public/"+file,import.meta.url),"utf8");
const html=source("messages.html");
const css=source("chaosphere-polish.css");
const packageCss=["chaosphere-neon.css","chaosphere-next.css","chaosphere-palette.css","chaosphere-themes.css","chaosphere-ascendant.css"].map(source).join("\n");
const extras=source("chaosphere-extras.js");
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(Boolean).pop();

test("Chaosphere's polished surface is scoped, accessible and retains existing security paths",()=>{
 assert.match(html,/href="\/chaosphere-realm\.css\?v=20261204-package1"/);
 assert.doesNotMatch(html,/<link[^>]+href="\/chaosphere-(?:polish|neon|next|themes|ascendant)\.css/,"Chaosphere styles must load through the single realm package owner");
 assert.match(html,/src="\/chaosphere-extras\.js\?v=[a-zA-Z0-9-]+"/);
 assert.match(html,/data-quote-message="'\+m\.id\+'"/);
 assert.match(html,/id="cs-emoji-toggle"[^>]+aria-expanded="false"/);
 assert.match(html,/id="cs-emoji-tray"[^>]+hidden/);
 assert.match(html,/type="button" data-insert-emoji="🔥"/);
 assert.match(extras,/dispatchEvent\(new Event\("input",\{bubbles:true\}\)\)/);
 assert.match(extras,/article\.classList\.contains\("deleted"\)/);
 assert.match(extras,/if\(composer\.hidden\|\|body\.disabled\)return false/);
 assert.doesNotMatch(extras,/fetch\s*\(|XMLHttpRequest|localStorage|sessionStorage/);
 assert.match(html,/messageSendQueues\.set\(conversationId,queued\)/);
 assert.match(html,/pendingAttachments/);
 assert.match(html,/aria-label="Copy link to message"/);
 assert.match(html,/reply_to_message_id:sendReplyTo/);
 assert.match(html,/cs-message-reply-context/);
 assert.match(extras,/KnightfallSetReply\(article\.dataset\.message,sender,original\)/);
 new vm.Script(extras);
 new vm.Script(inline);
});
test("New appearance preserves existing layout and member theme constraints",()=>{
 assert.match(css,/\.messages-shell\{/);
 assert.match(css,/\.messages-shell \.message\.mine/);
 assert.match(css,/\.messages-shell \.message\.theirs/);
 assert.match(css,/\.messages-shell \.composer/);
 assert.match(css,/\.messages-shell \.conversation\.active/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/@media\(max-width:480px\)/);
 assert.doesNotMatch(css,/[\n}]\s*(?:body|canvas|\.profile-shell|#profile)\s*\{/);
 assert.doesNotMatch(css,/url\(\s*['"]?https?:/);
 assert.doesNotMatch(css,/#[fF][fF]55[dD]8|#[cC]6[fF][fF]45/);
 const old=source("messages.css");
 assert.match(old,/\.chat-panel>#messages\{grid-row:5/);
 assert.match(old,/--messages-chat-top/);
});
test("Chaosphere chrome follows realm and global tokens instead of obsolete fixed paint",()=>{
 for(const token of [
  "--cs-wine:var(--kf-realm-glow",
  "--cs-gold:var(--kf-realm-metal",
  "--cs-shadow:var(--kf-global-ambient-shadow",
  "background:var(--kf-msg-base",
  "background:var(--cs-glass)"
 ])assert.ok((css+packageCss).includes(token==="background:var(--cs-glass)"?"--cs-glass":token),"Missing inherited design token: "+token);
 assert.ok(!css.includes("background:#11151c!important"),"Old composer field override returned");
 assert.ok(!css.includes("background:#14181f!important"),"Old fixed chat panel returned");
});

test("Quote and emoji actions update the existing draft without sending or storing private text",()=>{
 const controls=new Map(),listeners=new Map();
 const elem=(name,props={})=>({
  name,hidden:false,disabled:false,attrs:{},listeners:{},
  addEventListener(type,callback){const prior=this.listeners[type];this.listeners[type]=prior?(event=>{prior(event);callback(event)}):callback},
  dispatchEvent(event){this.listeners[event.type]?.(event);return true},
  setAttribute(name,value){this.attrs[name]=value},
  contains(){return false},
  ...props
 });
 const composer=elem("composer");
 const body=elem("body",{value:"",selectionStart:0,selectionEnd:0,
  setRangeText(text,start,end){this.value=this.value.slice(0,start)+text+this.value.slice(end);
   this.selectionStart=this.selectionEnd=start+text.length},
  focus(){this.focused=true},
 });
 const tray=elem("tray",{hidden:true});
 const toggle=elem("toggle");
 const transcript=elem("transcript");
 const status=elem("status",{textContent:"",className:""});
 const elements=new Map([["body",body],["composer",composer],["messages",transcript],["cs-emoji-toggle",toggle],["cs-emoji-tray",tray],["status",status]]);
 const doc={
  querySelector(sel){return sel===".messages-shell"?elem("shell"):null},
  getElementById(id){return elements.get(id)||null},
  addEventListener(type,handler){listeners.set(type,handler)}
 };
 const ctx=vm.createContext({document:doc,MutationObserver:class{observe(){}},Event:class{constructor(type,props){this.type=type;this.bubbles=props?.bubbles}}});
 let inputCount=0;body.listeners.input=()=>inputCount++;
 vm.runInContext(extras,ctx);
 toggle.listeners.click();
 assert.equal(tray.hidden,false);assert.equal(toggle.attrs["aria-expanded"],"true");
 const insertEmoji={dataset:{insertEmoji:"🔥"}};
 tray.listeners.click({target:{closest:()=>insertEmoji}});
 assert.equal(body.value,"🔥");assert.equal(inputCount,1);assert.equal(tray.hidden,true);
 const paragraph={textContent:"Private thoughts are mine to quote, not upload"};
 const sender={textContent:"Velvet Venom"};
 const article={dataset:{message:"42",rawBody:"Private thoughts are mine to quote, not upload"},classList:{contains:()=>false},querySelector(sel){return sel==="p"?paragraph:sender}};
 const button={closest:()=>article};
 const target={closest:sel=>sel==="[data-quote-message]"?button:null};
 let selected=null;
 ctx.window={KnightfallSetReply:(...args)=>{selected=args}};
 transcript.listeners.click({target});
 assert.deepEqual(selected,["42","Velvet Venom","Private thoughts are mine to quote, not upload"]);
 assert.match(status.textContent,/Reply linked to the original message/);

});


test("Pasted image attachments reuse the existing private upload picker and never auto-send",()=>{
 assert.match(extras,/body\.addEventListener\("paste"/);
 assert.match(extras,/attachmentInput\.dispatchEvent\(new Event\("change",\{bubbles:true\}\)\)/);
 assert.match(extras,/clipboardData\?\.files/);
 assert.match(extras,/new DataTransfer\(\)/);
 assert.match(extras,/\^image/);
 assert.doesNotMatch(extras,/requestSubmit\(|\/api\/messages\/conversations|fetch\s*\(/);
 assert.match(html,/Paste a picture to attach/);
});
test("Mobile conversation keeps Miss Chaos available above the composer",()=>{
 assert.match(css,/body:has\(\.messages-shell \.message-layout\.show-chat\) #miss-chaos-presence/);
 assert.match(css,/top:calc\(var\(--messages-chat-top,62px\) \+ 76px\)!important/);
 assert.match(css,/>:not\(#miss-chaos-launcher\):not\(#mc-restore\)/);
});


test("Message photos open in a local accessible dialog with vetted attachment origins",()=>{
 assert.match(extras,/a\.message-attachment\.image-preview/);
 assert.match(extras,/new URL\(anchor.href,location\.origin\)/);
 assert.match(extras,/url\.origin===location\.origin\|\|url\.origin==="https:\/\/api\.ash-fall\.com"/);
 assert.match(extras,/event\.preventDefault\(\);show\(\);lightbox\.showModal\(\)/);
 assert.match(extras,/lightbox\.onclose=/);
 assert.match(extras,/querySelector\("\.attachment-info strong"\)\?\.textContent/);
 assert.match(css,/\.cs-image-lightbox::backdrop/);
 assert.match(css,/max-height:calc\(100dvh - 178px\)/);
 assert.doesNotMatch(extras,/fetch\s*\(/);
});


test("Message bubbles show safe sender avatars or readable initials",()=>{
 assert.match(html,/function safeMessageSenderAvatar\(m,mine\)/);
 assert.match(html,/function messageAvatarMarkup\(m,mine\)/);
 assert.match(html,/messageAvatarMarkup\(m,mine\)\+'<div class="message-meta">/);
 assert.match(html,/m\?\.sender_avatar_url\|\|m\?\.avatar_url/);
 assert.match(html,/convo\?\.kind!=="group"/);
 assert.match(html,/onerror="this.hidden=true;this.nextElementSibling.hidden=false"/);
 assert.match(css,/\.messages-shell \.message \.cs-message-avatar/);
 assert.match(css,/\.messages-shell \.message\.mine \.cs-message-avatar/);
 assert.match(css,/\.cs-message-avatar \.cs-message-initial:not\(\[hidden\]\)/);
});


test("Broken sender pictures hide correctly despite explicit image display styling",()=>{
 assert.match(css,/\.cs-message-avatar \.message-avatar-img\[hidden\]/);
 assert.match(css,/\.cs-message-avatar \.cs-message-initial\[hidden\]\{display:none!important\}/);
 assert.match(html,/const attachmentDrafts=new Map\(\)/);
 assert.match(html,/onerror="this.hidden=true;this.nextElementSibling.hidden=false"/);
});

test("Attachment drafts stay isolated across conversation switches and failed sends",()=>{
 assert.match(html,/attachmentDrafts\.set\(previousId,pendingAttachments\)/);
 assert.match(html,/pendingAttachments=attachmentDrafts\.get\(Number\(id\)\)\|\|\[\]/);
 assert.match(html,/attachmentDrafts\.set\(conversationId,\[\.\.\.queuedAttachments,/);
 assert.doesNotMatch(html,/sendingAttachmentIds|discardPendingAttachments/);
});
