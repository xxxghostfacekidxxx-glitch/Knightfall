import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";
const root=new URL("../public/",import.meta.url);
const js=readFileSync(new URL("profile.js",root),"utf8");
const css=readFileSync(new URL("profile.css",root),"utf8");
const cssBridge=/@import url\("https:\/\/cdn\.jsdelivr\.net\/gh\/xxxghostfacekidxxx-glitch\/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/profile\.css"\)/.test(css);
test("profile script is valid JavaScript",()=>{assert.doesNotThrow(()=>new Script(js,{filename:"profile.js"}));});
test("profile links reject unsafe URL schemes",()=>{
 const match=js.match(/const safeExternalUrl = ([^;]+);/);
 assert.ok(match,"URL sanitizer exists");
 assert.match(js,/\["https:","http:"\]/);
 assert.match(js,/const safeWebsite = safeExternalUrl\(u.website_url\)/);
});
test("profile jump links only target rendered sections",()=>{
 assert.match(js,/const section=root.querySelector\(selector\)/);
 assert.match(js,/if\(!section\)continue/);
 assert.match(js,/aria-label","Profile sections"/);
 assert.match(js,/if\(jump.children.length>1\)/);
});
test("profile navigation supports mobile and keyboard access",()=>{
 if(cssBridge)assert.match(css,/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/profile\.css/);
 else {
  assert.match(css,/\.profile-jump a:focus-visible/);
  assert.match(css,/\.profile-jump\{flex-wrap:nowrap;overflow-x:auto/);
  assert.match(css,/scroll-margin-top/);
 }
});

test("profile editor section navigation targets real editor panels",()=>{
 const html=readFileSync(new URL("profile-edit.html",root),"utf8");
 for(const id of ["studio-appearance","studio-interests","studio-privacy","layout-studio","birth-chart-studio"]){
   assert.match(html,new RegExp('href="#'+id+'"'),"jump link "+id);
   assert.match(html,new RegExp('id="'+id+'"'),"section "+id);
 }
 assert.match(html,/class="studio-save-bar"/);
 assert.match(html,/type="submit">Save profile/);
});
test("cover photo and member details remain usable on phones",()=>{
 if(cssBridge)assert.match(css,/profile\.css/);
 else {
  assert.match(css,/#profile \.profile-cover::after/);
  assert.match(css,/#profile:has\(\.profile-cover\) \.profile-top/);
  assert.match(css,/#profile dl\{display:grid/);
  assert.match(css,/\.studio-jump a:focus-visible/);
  assert.match(css,/\.studio-save-bar button\{width:100%\}/);
 }
});

test("profile shortcuts follow visible customized panels and include photo gallery",()=>{
 assert.match(js,/function refreshProfileJump\(\)/);
 assert.match(js,/\["#profile-photo-gallery","Photos"\]/);
 assert.match(js,/\["\.profile-social-panel","Updates"\]/);
 assert.match(js,/if\(!section\|\|section.hidden\)continue/);
 assert.match(js,/refreshProfileJump\(\);\}/);
});
test("gallery validates size and image format before uploading",()=>{
 assert.match(js,/file.size>8\*1024\*1024/);
 assert.match(js,/\["image\/jpeg","image\/png","image\/gif","image\/webp"\]/);
 assert.match(js,/finally\{button.disabled=false;\}/);
});

test("gallery viewer restores scroll and disables navigation for one photo",()=>{
 assert.match(js,/document\.body\.style\.overflow="hidden"/);
 assert.match(js,/document\.body\.style\.overflow=previousBodyOverflow/);
 assert.match(js,/\[data-prev\]"\)\.disabled=galleryPhotos\.length<2/);
 assert.match(js,/\[data-next\]"\)\.disabled=galleryPhotos\.length<2/);
});
test("album picker uses a real select instead of a typed album name",()=>{
 assert.match(js,/data-photo-album/);
 assert.match(js,/Choose album for photo/);
 assert.match(js,/albumIds\.find\(a=>String\(a\.id\)===selected\)/);
 assert.doesNotMatch(js,/prompt\("Add to which album/);
});

test("public profile endpoint loads its own layout and survives corrupt optional JSON",()=>{
 const api=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
 const start=api.indexOf("const userMatch=url.pathname.match");
 const end=api.indexOf("// Die-ary:",start);
 assert.ok(start>=0&&end>start,"public profile handler exists");
 const handler=api.slice(start,end);
 assert.match(handler,/const layoutRow=await env\.DB\.prepare\("SELECT layout_json FROM profile_layouts WHERE user_id=\?"\)/);
 assert.match(handler,/profile_layout:profileLayout/);
 assert.match(handler,/birth_chart:publicBirthChart/);
 assert.match(handler,/catch\(error\)\{console\.error\("profile_layout_parse_failed"/);
 assert.match(handler,/catch\(error\)\{console\.error\("profile_birth_chart_parse_failed"/);
});
test("profile actions respect account identity and verified Lord Vader capability",()=>{
 assert.match(js,/if\(me\.user\?\.staff_access\?\.can_eye_of_horus===true&&ownProfile\)renderDeveloperControls\(\)/);
 assert.doesNotMatch(js,/is_isis|Osiris|Isis/);
 assert.match(js,/fallbackOwn\?/);
 assert.match(js,/!signedIn\?/);
 assert.match(js,/button\.onclick=async\(\)=>\{button\.disabled=true;try\{await api\("\/api\/friends\/"/);
});


test("Gothic profile panels and member-selected appearances stay responsive",()=>{
 const profile=readFileSync(new URL("profile.html",root),"utf8");
 const editor=readFileSync(new URL("profile-edit.html",root),"utf8");
 assert.match(profile,/profile\.css\?v=20261115-gothic9/);
 assert.match(editor,/profile\.css\?v=20261115-gothic9/);
 if(cssBridge)assert.match(css,/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/profile\.css/);
 else {
  for(const selector of [
   ".profile-shell .studio-theme-presets button[aria-pressed=\"true\"]",
   ".profile-shell .studio-layout-presets button",
   "#profile .profile-stats>div",
   "#profile dl>div",
   "#profile .wallet-card",
   "#profile .friend-card",
   ".profile-shell .studio-preview-card"
  ]) assert.ok(css.includes(selector),"Missing themed profile box: "+selector);
  const colors=[...css.matchAll(/#[0-9a-fA-F]{6}\b/g)].map(match=>match[0]);
  const retired=colors.filter(hex=>{
   if(new Set(["#c7a77c","#ece1d3","#f7e0a1","#d7a85c","#fbe5a0","#e2b861"]).has(hex.toLowerCase()))return false;
   const [r,g,b]=[1,3,5].map(i=>Number.parseInt(hex.slice(i,i+2),16));
   return r>=g&&g>=b&&r-b>=10;
  });
  assert.deepEqual([...new Set(retired)],[],"Retired brown profile colors returned");
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 }
});

test("member profile tools are centralized in the account hub",()=>{
 const account=readFileSync(new URL("account.html",root),"utf8");
 const home=readFileSync(new URL("member-home.html",root),"utf8");
 const accountCss=readFileSync(new URL("account.css",root),"utf8");
 const accountCssBridge=/@import url\("https:\/\/cdn\.jsdelivr\.net\/gh\/xxxghostfacekidxxx-glitch\/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/account\.css"\)/.test(accountCss);
 const tools=account.slice(account.indexOf("account-profile-tools"),account.indexOf("account-grid"));
 assert.ok(tools.length>0,"account profile tools render before account details");
 for(const href of ["/profile-edit.html","/profile-edit.html#studio-appearance","/avatar-studio.html","/mascot-pets.html","/mascot-room.html","/friends.html","/die-ary.html"]){
  assert.ok(tools.includes('href="'+href+'"'),"account hub includes "+href);
 }
 assert.match(tools,/profile-saved/);
 if(accountCssBridge)assert.match(accountCss,/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/account\.css/);else assert.match(accountCss,/\.account-profile-tool-grid/);
 assert.doesNotMatch(home,/href="\/profile-edit\.html"/);
 assert.doesNotMatch(home,/data-member-home-nav="\/profile-edit\.html"/);
});
test("public profile owner shortcuts lead to account hub, not scattered tools",()=>{
 assert.match(js,/\[\["⚙ Your Account & Profile Tools","\/account\.html"\]\]/);
 const ownerActions=js.match(/const actions=adminView\?([\s\S]*?);\n/);
 assert.ok(ownerActions);
 assert.match(ownerActions[0],/href="\/account\.html"/);
 assert.doesNotMatch(ownerActions[0],/profile-edit\.html|avatar-studio\.html|die-ary\.html|mascot-pets\.html|friends\.html/);
});

test("generated profile section links use matching space-free fragment IDs",()=>{
 const start=js.indexOf("function refreshProfileJump(){");
 const end=js.indexOf("function applyProfileLayout(",start);
 assert.ok(start>=0&&end>start);
 const sections=new Map([[".profile-birth-chart",{id:"",hidden:false}],[".activity-grid",{id:"",hidden:false}]]);
 const nav={children:[],setAttribute(){},append(link){this.children.push(link);}};
 const root={querySelector(selector){
   if(selector===".profile-actions-wrap")return {after(node){assert.equal(node,nav);}};
   return sections.get(selector)||null;
 }};
 let connected=false;
 const document={createElement(tag){return tag==="nav"?nav:{href:"",textContent:""};}};
 const context={root,document,connectProfileJump(node){assert.equal(node,nav);connected=true;},profileJumpObserver:null};
 new Script(js.slice(start,end)+"\nrefreshProfileJump();").runInNewContext(context);
 assert.ok(connected);
 assert.equal(nav.children.length,2);
 for(const [index,section] of [...sections.values()].entries()){
   assert.doesNotMatch(section.id,/\s/);
   assert.equal(nav.children[index].href,"#"+section.id);
 }
 assert.equal(sections.get(".profile-birth-chart").id,"profile-section-birth-chart");
});
