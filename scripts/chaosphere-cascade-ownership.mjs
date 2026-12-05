// Shared Knightfall theme and Chaosphere cascade ownership audit.
// File order mirrors theme.css imports and messages.html -> chaosphere-realm.css imports.
// --fix removes only losing declarations for identical selector/property/scope
// combinations. Cascade winners, custom properties, fallback declarations in
// winning files, and distinct media scopes stay intact.
import {readFileSync,writeFileSync} from "node:fs";

const root=new URL("../public/",import.meta.url);
const stacks=[
 {name:"Shared Knightfall theme",files:[
  "design-system.css","visual-refresh.css","knightfall-section-foundations.css",
  "knightfall-gothic-chrome.css","knightfall-illustrated-realms.css",
  "knightfall-unified-theme.css","theme-crew.css","knightfall-requiem.css",
  "realm-theme-engine.css","global-design-controls.css","egyptian-eclipse-theme.css",
  "knightfall-art-theme-variables.css","knightfall-art-theme-template.css"
 ]},
 {name:"Chaosphere",files:[
  "messages.css","chaosphere-polish.css","chaosphere-neon.css","chaosphere-next.css",
  "chaosphere-palette.css","chaosphere-themes.css","chaosphere-ascendant.css"
 ]}
];

function parse(css,file,fileOrder){
 const masked=css.replace(/\/\*[\s\S]*?\*\//g,m=>" ".repeat(m.length));
 const stack=[],records=[];let start=0,quote=null,seq=0;
 for(let i=0;i<masked.length;i++){
  const c=masked[i];
  if(quote){if(c==="\\"){i++;continue}if(c===quote)quote=null;continue}
  if(c==='"'||c==="'"){quote=c;continue}
  if(c==="{"){stack.push({selector:masked.slice(start,i).trim().replace(/\s+/g," "),bodyStart:i+1});start=i+1;continue}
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
        records.push({file,fileOrder,selector:frame.selector,scope,prop:match[1].toLowerCase(),value,
         important:/!important\s*$/i.test(value),seq:seq++,start:segmentStart+leading,end:j+(ch===";"?1:0)});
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

const fileNames=[...new Set(stacks.flatMap(stack=>stack.files))];
const contents=Object.fromEntries(fileNames.map(file=>[file,readFileSync(new URL(file,root),"utf8")]));
const audits=stacks.map(stack=>{
 const all=stack.files.flatMap((file,index)=>parse(contents[file],file,index));
 const groups=new Map();
 for(const record of all){
  const key=record.scope+"\u0000"+record.selector+"\u0000"+record.prop;
  const list=groups.get(key)||[];list.push(record);groups.set(key,list);
 }
 const plans=[];
 for(const [key,records] of groups){
  const owners=[...new Set(records.map(r=>r.file))];
  if(owners.length<2||new Set(records.map(r=>r.value)).size<2)continue;
  const ranked=owners.map(file=>{
   const own=records.filter(r=>r.file===file),important=Math.max(...own.map(r=>Number(r.important)));
   return {file,important,order:stack.files.indexOf(file),last:Math.max(...own.filter(r=>Number(r.important)===important).map(r=>r.seq))};
  }).sort((a,b)=>b.important-a.important||b.order-a.order||b.last-a.last);
  plans.push({key,winner:ranked[0].file,losers:ranked.slice(1).map(r=>r.file),records});
 }
 const removals=new Map(stack.files.map(file=>[file,[]]));
 for(const plan of plans)for(const record of plan.records)if(plan.losers.includes(record.file))removals.get(record.file).push(record);
 return {name:stack.name,plans,removals};
});

if(process.argv.includes("--fix")){
 for(const audit of audits)for(const file of stacks.find(stack=>stack.name===audit.name).files){
  let css=contents[file];
  for(const range of audit.removals.get(file).sort((a,b)=>b.start-a.start))css=css.slice(0,range.start)+css.slice(range.end);
  if(css!==contents[file])writeFileSync(new URL(file,root),css);
 }
 for(const audit of audits)console.log(audit.name,"removed losing declarations:",[...audit.removals.values()].reduce((n,list)=>n+list.length,0));
}
let conflicts=0,removed=0;
for(const audit of audits){
 const count=[...audit.removals.values()].reduce((n,list)=>n+list.length,0);
 conflicts+=audit.plans.length;removed+=count;
 console.log(audit.name+":",audit.plans.length,"conflicting selector/property groups,",count,"losing declarations.");
}
console.log("THEME CASCADE AUDIT:",conflicts,"conflicting groups across",stacks.length,"stacks.");
if(conflicts&&!process.argv.includes("--fix"))process.exitCode=1;
