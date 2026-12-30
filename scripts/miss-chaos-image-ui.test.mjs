import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {checkChaosLocalPhoto} from "../public/chaos-chat-image-picker.mjs";
const load=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const fullHtml=load("public/miss-chaos.html");
const isisHtml=load("public/samantha-chaos.html");
const nav=load("public/nav.js");
const library=load("public/devil-tools.html");
const libraryJs=load("public/creator-art-studio.js");
const imageModule=load("public/chaos-chat-image-picker.mjs");

test("public Knightfall Miss Chaos uses its member chat while Samantha remains isolated",()=>{
 assert.doesNotMatch(fullHtml,/https:\\/\\/miss-chaos\\.ash-fall\\.com\\//);
 assert.match(fullHtml,/chat-form/);
 assert.match(fullHtml,/message-input/);
 assert.match(fullHtml,/miss-chaos\\.js/);
 assert.doesNotMatch(fullHtml,/admin-chaos-archive|chaos-textract\\.html/);
 assert.doesNotMatch(isisHtml,/miss-chaos\\.js|chat-form|message-input|chaos-chat-image-picker/);
 assert.match(nav,/miss-chaos-presence\\.js/);
});

test("browser image selection rejects unsafe formats and oversized files",()=>{
 const base={name:"photo.jpg",type:"image/jpeg",size:2048};
 assert.equal(checkChaosLocalPhoto(base),base);
 assert.equal(checkChaosLocalPhoto({...base,type:"image/heic"}).type,"image/heic");
 assert.throws(()=>checkChaosLocalPhoto({...base,type:"image/svg+xml"}),/Choose/);
 assert.throws(()=>checkChaosLocalPhoto({...base,type:"application/pdf"}),/Choose/);
 assert.throws(()=>checkChaosLocalPhoto({...base,size:9*1024*1024}),/Choose/);
 assert.match(imageModule,/createImageBitmap\(file\)/);
 assert.match(imageModule,/canvas\.toDataURL\("image\/jpeg"/);
 assert.match(imageModule,/field\.accept="image\/\*"/);
 assert.match(imageModule,/event\.clipboardData\?\.files/);
 assert.doesNotMatch(imageModule,/\bfetch\s*\(|XMLHttpRequest|WebSocket|localStorage\.setItem|sessionStorage\.setItem/);
});

test("Site Image Library exposes Android Photos picker and clipboard fallback",()=>{
 assert.match(library,/id="kf-art-photo-input" accept="image\/\*"/);
 assert.match(library,/for="kf-art-photo-input"/);
 assert.match(library,/Google Photos cloud-only items/);
 assert.match(library,/id="kf-art-paste"/);
 assert.match(libraryJs,/photoInput\?\.addEventListener\('change'/);
 assert.match(libraryJs,/navigator\.clipboard\.read\(\)/);
 assert.match(libraryJs,/KnightfallPhotoUpload\.decode\(file\)/);
 assert.match(load("public/photo-upload.js"),/createImageBitmap\(file\)/);
 assert.match(libraryJs,/image\/heic/);
 assert.match(libraryJs,/api\/devil-tools\/asset-submissions/);
});
