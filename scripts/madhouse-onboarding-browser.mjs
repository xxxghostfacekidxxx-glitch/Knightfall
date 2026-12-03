import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {extname,resolve,sep} from "node:path";
import {chromium} from "playwright";

const site="https://ash-fall.com";
const API="https://api.ash-fall.com";
const origin={"access-control-allow-origin":site,"access-control-allow-credentials":"true"};
const siteRoot=resolve("public");
const contentTypes={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json"};
const categories=[
 {id:1,slug:"general",name:"General Discussion"},
 {id:51,slug:"general-discussions",name:"General Discussions"},
 {id:6,slug:"community",name:"Community"},
 {id:23,slug:"sanctum-infernum",name:"The Sanctum Infernum"},
 {id:30,slug:"star-wars",name:"Star Wars"},
 {id:33,slug:"jedi-temple",name:"Jedi Temple"},
 {id:32,slug:"anime",name:"Anime"},
 {id:31,slug:"diy-survival",name:"DIY Survival"},
 {id:21,slug:"astrology",name:"Astrology"},
 {id:88,slug:"adults-only",name:"Adults Only"}
];
const recent=[
  {id:1,category_id:6,title:"Hello, Madhouse",display_name:"Public member",updated_at:"2026-12-01T14:00:00Z",reply_count:2},
  {id:2,category_id:23,title:"Library discussion",display_name:"Forum member",updated_at:"2026-12-02T14:00:00Z",reply_count:3},
  {id:3,category_id:88,title:"Not a public forum thread"},
  {id:4,category_id:51,title:"Old General archive"},
  {id:5,category_id:33,title:"Jedi study discussion"}
];

const browser=await chromium.launch({headless:true,...(process.env.KF_CHROMIUM_PATH?{executablePath:process.env.KF_CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
async function context(width,signedIn){
  const ctx=await browser.newContext({viewport:{width,height:820},isMobile:width<800,hasTouch:width<800,serviceWorkers:"block"});
  const reads=[];
  await ctx.route(/^https?:\/\//,async route=>{
    const request=route.request();
    const url=new URL(request.url());
    if(url.origin===API){
      if(url.pathname==="/api/activity/ping")return route.fulfill({status:200,json:{},headers:origin});
      assert.equal(request.method(),"GET","Unexpected account or forum write: "+url.pathname);
      reads.push(url.pathname+url.search);
      let data={};
      if(url.pathname==="/api/theme")data={preset:"mustafar_forge",revision:2,realms:{}};
      if(url.pathname==="/api/categories")data={categories};
      if(url.pathname==="/api/threads"){
        const id=url.searchParams.get("category_id");
        data={threads:id?recent.filter(t=>String(t.category_id)===id):recent};
      }
      if(url.pathname==="/api/auth/me"){
        const user={id:431,username:"test-member",status:"active",staff_access:{can_admin:false}};
        data={user:signedIn?user:null,session_pending:false};
      }
      return route.fulfill({status:200,json:data,headers:origin});
    }
    if(url.origin!==site)return route.abort();
    let file=resolve(siteRoot,"."+decodeURIComponent(url.pathname));
    if(file!==siteRoot&&!file.startsWith(siteRoot+sep))return route.abort();
    if(url.pathname==="/")file=resolve(siteRoot,"index.html");
    if(!extname(file))file+=".html";
    try{
      const bytes=await readFile(file);
      return route.fulfill({status:200,body:bytes,contentType:contentTypes[extname(file)]||"application/octet-stream"});
    }catch{return route.fulfill({status:404,body:"Not found"});}
  });
  return {ctx,reads};
}
try{
  for(const width of [360,1280]){
    const {ctx,reads}=await context(width,false);
    const page=await ctx.newPage();
    await page.goto(site+"/community.html");
    await page.locator("#threads").getByText("Hello, Madhouse").waitFor();
    assert.equal(await page.getByRole("heading",{name:"General Discussion",exact:true}).count(),1);
    for(const title of ["Anime","DIY Survival","Astrology","Sanctum of Inferno"])
      assert.equal(await page.getByRole("heading",{name:title,exact:true}).count(),1,title);
    assert.equal(await page.getByText("Not a public forum thread").count(),0);
    assert.equal(await page.getByRole("heading",{name:"Jedi Temple",exact:true}).count(),0);
    assert.match(await page.locator("#threads").innerText(),/Old General archive/);
    assert.deepEqual(reads.filter(path=>path.startsWith("/api/threads")),["/api/threads?limit=50"]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),"Forum overflows viewport");
    assert.equal(await page.getByRole("navigation",{name:"First steps in the Madhouse"}).evaluate(node=>getComputedStyle(node).position),"static");
    await page.getByRole("link",{name:"Introduce yourself"}).click();
    await page.locator("#topic-title").getByText("Community",{exact:true}).waitFor();
    assert.equal(await page.locator("#topic-threads a").getAttribute("href"),"/thread.html?id=1");
    const register=await page.locator("#account-note").getByRole("link",{name:"create an account"}).getAttribute("href");
    assert.equal(new URL(register,site).searchParams.get("mode"),"register");
    assert.equal(new URL(register,site).searchParams.get("next"),"/create-thread.html?category_id=6");
    await ctx.close();
  }
  for(const query of ["category_slug=sanctum-of-inferno","category_slug=sanctum-infernum","category_id=23"]){
    const {ctx,reads}=await context(390,false);
    const page=await ctx.newPage();
    await page.goto(site+"/community-topic.html?"+query);
    await page.getByRole("heading",{name:"Sanctum of Inferno",exact:true}).waitFor();
    await page.getByRole("link",{name:"Library discussion"}).waitFor();
    assert.deepEqual(reads.filter(path=>path.startsWith("/api/threads")),["/api/threads?category_id=23"]);
    assert.equal(await page.getByRole("link",{name:"Visit Sanctum of Inferno"}).getAttribute("href"),"/sanctum-of-inferno.html");
    await ctx.close();
  }
  {
    const {ctx,reads}=await context(390,false);
    const page=await ctx.newPage();
    await page.goto(site+"/community-topic.html?category_slug=bad");
    await page.getByRole("heading",{name:"Topic unavailable"}).waitFor();
    assert.equal(await page.locator("#refresh-threads").isDisabled(),true);
    assert.equal(await page.getByRole("link",{name:"Browse all Madhouse topics"}).getAttribute("href"),"/community.html");
    assert.deepEqual(reads.filter(path=>path.startsWith("/api/threads")),[]);
    await page.goto(site+"/create-thread.html?category_slug=community");
    await page.waitForURL(url=>url.pathname==="/auth.html");
    assert.equal(new URL(page.url()).searchParams.get("next"),"/create-thread.html?category_slug=community");
    await ctx.close();
  }
  {
    const {ctx}=await context(390,true);
    const page=await ctx.newPage();
    await page.goto(site+"/community-topic.html?category_slug=community");
    await page.getByRole("link",{name:"Start a thread"}).click();
    await page.waitForFunction(()=>document.getElementById("thread-category")?.value==="6");
    assert.equal(await page.getByRole("link",{name:"Back to Community"}).getAttribute("href"),"/community-topic.html?category_id=6");
    assert.equal(await page.locator("#thread-category").getByRole("option",{name:"General Discussion",exact:true}).count(),1);
    await page.goto(site+"/create-thread.html?category_id=51");
    await page.waitForFunction(()=>document.getElementById("thread-category")?.value==="51");
    await page.goto(site+"/community-topic.html?category_slug=star-wars");
    const jedi=page.getByRole("link",{name:"Jedi Temple",exact:true});
    await jedi.click();
    await page.getByRole("heading",{name:"Jedi Temple",exact:true}).waitFor();
    assert.equal(await page.getByRole("link",{name:"Enter the Academy"}).getAttribute("href"),"/force-academy.html?path=jedi");
    await ctx.close();
  }
  console.log("Madhouse public directory, compact mobile journey, Sanctum aliases, signed-out return, and signed-in composer verified.");
}finally{await browser.close();}
