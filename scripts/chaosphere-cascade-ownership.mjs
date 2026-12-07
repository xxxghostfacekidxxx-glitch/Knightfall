// Shared Knightfall, Chaosphere and Moonology cascade ownership audit.
// File order mirrors theme.css imports, messages.html -> chaosphere-realm.css,
// and Moonology local CSS -> shared theme -> final Sanctum page layer.
// --fix removes losing declarations for identical selector/property/scope
// combinations. Cascade winners, custom properties, fallback declarations in
// winning rule blocks, and distinct media scopes stay intact.
import {readFileSync,writeFileSync} from "node:fs";
const root=new URL("../public/",import.meta.url);
const sharedThemeFiles=["design-system.css","visual-refresh.css","knightfall-section-foundations.css","knightfall-gothic-chrome.css","knightfall-illustrated-realms.css","knightfall-unified-theme.css","theme-crew.css","knightfall-requiem.css","realm-theme-engine.css","global-design-controls.css","egyptian-eclipse-theme.css","knightfall-art-theme-variables.css","knightfall-art-theme-template.css"];
const stacks=[
 {name:"Shared Knightfall theme",files:sharedThemeFiles},
 {name:"Chaosphere",files:["messages.css","chaosphere-polish.css","chaosphere-neon.css","chaosphere-next.css","chaosphere-palette.css","chaosphere-themes.css","chaosphere-ascendant.css"]},
 {name:"Moonology page cascade",files:["moonology.css",...sharedThemeFiles,"celestial-sanctum-theme.css"],ownedFiles:["moonology.css","celestial-sanctum-theme.css"]}
];
function parse(css,file,fileOrder){
 const masked=css.replace(/\/\*[\s\S]*?\*\//g,m=>" ".repeat(m.length)),stack=[],records=[];
 let start=0,quote=null,seq=0,ruleSeq=0;
 for(let i=0;i<masked.length;i++){
  const c=masked[i];
  if(quote){if(c==="\\"){i++;continue}if(c===quote)quote=null;continue}
  if(c==='"'||c==="'"){quote=c;continue}
  if(c==="{"){stack.push({selector:masked.slice(start,i).trim().replace(/\s+/g," "),bodyStart:i+1,ruleId:ruleSeq++});start=i+1;continue}
  if(c==="}"){
   const frame=stack.pop();
   if(frame&&!frame.selector.startsWith("@")&&!stack.some(x=>/^@(?:-\w+-)?keyframes/.test(x.selector))){
    const scope=stack.filter(x=>x.selector.startsWith("@")).map(x=>x.selector).join(" / ");
    let segmentStart=frame.bodyStart,depth=0,declQuote=null;
    for(let j=frame.bodyStart;j<=i;j++){
     const ch=masked[j];
     if(declQuote){if(ch==="\\"){j++;continue}if(ch===declQuote)declQuote=null;continue}
     if(ch==='"'||ch==="'"){declQuote=ch;continue}
     if(ch==="("||ch==="[")depth++;
     if(ch===")"||ch==="]")depth--;
     if((ch===";"&&depth===0)||j===i){
      const segment=masked.slice(segmentStart,j),leading=segment.search(/\S/);
      if(leading>=0){
       const match=segment.slice(leading).match(/^([-\w]+)\s*:\s*([\s\S]*)$/);
       if(match&&!match[1].startsWith("--")){
        const value=match[2].trim();
        records.push({file,fileOrder,selector:frame.selector,scope,prop:match[1].toLowerCase(),value,important:/!important\s*$/i.test(value),seq:seq++,ruleId:frame.ruleId,start:segmentStart+leading,end:j+(ch===";"?1:0)});
       }
      }
      segmentStart=j+1;
     }
    }
   }
   start=i+1;
  }
 }
 return records;
}
const allFiles=[...new Set(stacks.flatMap(x=>x.files))];
const contents=Object.fromEntries(allFiles.map(file=>[file,readFileSync(new URL(file,root),"utf8")]));
const audits=stacks.map(stackDef=>{
 const records=stackDef.files.flatMap((file,index)=>parse(contents[file],file,index)),groups=new Map();
 for(const record of records){const key=record.scope+"\u0000"+record.selector+"\u0000"+record.prop,list=groups.get(key)||[];list.push(record);groups.set(key,list);}
 const plans=[];
 for(const [key,group] of groups){
  if(stackDef.ownedFiles&&!group.some(x=>stackDef.ownedFiles.includes(x.file)))continue;
  if(new Set(group.map(x=>x.value)).size<2)continue;
  const owners=[...new Set(group.map(x=>x.file))];
  const fileRanks=owners.map(file=>{const own=group.filter(x=>x.file===file),important=Math.max(...own.map(x=>Number(x.important)));return {file,important,order:stackDef.files.indexOf(file),last:Math.max(...own.filter(x=>Number(x.important)===important).map(x=>x.seq))};}).sort((a,b)=>b.important-a.important||b.order-a.order||b.last-a.last);
  const winnerFile=fileRanks[0].file;
  const ruleRanks=[...new Set(group.filter(x=>x.file===winnerFile).map(x=>x.ruleId))].map(ruleId=>{const own=group.filter(x=>x.file===winnerFile&&x.ruleId===ruleId),important=Math.max(...own.map(x=>Number(x.important)));return {ruleId,important,last:Math.max(...own.filter(x=>Number(x.important)===important).map(x=>x.seq))};}).sort((a,b)=>b.important-a.important||b.ruleId-a.ruleId||b.last-a.last);
  const winnerRule=ruleRanks[0].ruleId,losers=group.filter(x=>x.file!==winnerFile||(x.file===winnerFile&&x.ruleId!==winnerRule));
  if(losers.length)plans.push({losers});
 }
 const removals=new Map(stackDef.files.map(file=>[file,[]]));
 for(const plan of plans)for(const record of plan.losers)removals.get(record.file).push(record);
 return {name:stackDef.name,files:stackDef.files,plans,removals};
});
if(process.argv.includes("--fix")){
 for(const audit of audits)for(const file of audit.files){
  let css=contents[file];
  for(const range of audit.removals.get(file).sort((a,b)=>b.start-a.start))css=css.slice(0,range.start)+css.slice(range.end);
  css=css.replace(/(^|\n)([^@{}\n][^{}\n]*)\{\s*\}/g,"$1");
  if(css!==contents[file])writeFileSync(new URL(file,root),css);
 }
}
let conflicts=0,removed=0;
for(const audit of audits){const count=[...audit.removals.values()].reduce((n,list)=>n+list.length,0);conflicts+=audit.plans.length;removed+=count;console.log(audit.name+":",audit.plans.length,"conflicting selector/property groups,",count,"losing declarations.");}
console.log("THEME CASCADE AUDIT:",conflicts,"conflicting groups across",stacks.length,"stacks,",removed,"losing declarations.");
if(conflicts&&!process.argv.includes("--fix"))process.exitCode=1;
