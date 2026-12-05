// Chaosphere cascade ownership audit.
// CSS order mirrors messages.html -> chaosphere-realm.css imports.
// --fix removes only losing declarations for identical selector/property/scope
// combinations. The computed cascade winner is retained; custom properties,
// fallback declarations in the winning file, and different media scopes stay intact.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const root=new URL("../public/",import.meta.url);
const files=["messages.css","chaosphere-polish.css","chaosphere-neon.css","chaosphere-next.css","chaosphere-palette.css","chaosphere-themes.css","chaosphere-ascendant.css"];
function parse(css,file,fileOrder){
 const masked=css.replace(/\\/\\*[\\s\\S]*?\\*\\//g,m=>" ".repeat(m.length));
 const stack=[],records=[];let start=0,quote=null,seq=0;
 for(let i=0;i<masked.length;i++){
  const c=masked[i];
  if(quote){if(c==="\\\\"){i++;continue}if(c===quote)quote=null;continue}
  if(c==='"'||c==="'"){quote=c;continue}
  if(c==="{"){stack.push({selector:masked.slice(start,i).trim().replace(/\\s+/g," "),bodyStart:i+1});start=i+1;continue}
  if(c==="}"){
   const frame=stack.pop();
   if(frame&&!frame.selector.startsWith("@")&&!stack.some(x=>/^@(?:-\\w+-)?keyframes/.test(x.selector))){
    const scope=stack.filter(x=>x.selector.startsWith("@")).map(x=>x.selector).join(" / ");
    let segmentStart=frame.bodyStart,depth=0,declQuote=null;
    for(let j=frame.bodyStart;j<=i;j++){
     const ch=masked[j];
     if(declQuote){if(ch==="\\\\"){j++;continue}if(ch===declQuote)declQuote=null;continue}
     if(ch==='"'||ch==="'"){declQuote=ch;continue}
     if(ch==="("||ch==="[")depth++;
     if(ch===")"||ch==="]")depth--;
     if((ch===";"&&depth===0)||j===i){
      const segment=masked.slice(segmentStart,j),leading=segment.search(/\\S/);
      if(leading>=0){
       const match=segment.slice(leading).match(/^([-\\w]+)\\s*:\\s*([\\s\\S]*)$/);
       if(match&&!match[1].startsWith("--")){
        const value=match[2].trim();
        records.push({file,fileOrder,selector:frame.selector,scope,prop:match[1].toLowerCase(),value,
         important:/!important\\s*$/i.test(value),seq:seq++,start:segmentStart+leading,end:j+(ch===";"?1:0)});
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
const contents=Object.fromEntries(files.map(file=>[file,readFileSync(new URL(file,root),"utf8")]));
const all=files.flatMap((file,index)=>parse(contents[file],file,index));
const groups=new Map();
for(const record of all){const key=record.scope+"\\u0000"+record.selector+"\\u0000"+record.prop;const list=groups.get(key)||[];list.push(record);groups.set(key,list);}
const plans=[];
for(const [key,records] of groups){
 const owners=[...new Set(records.map(r=>r.file))];
 if(owners.length<2||new Set(records.map(r=>r.value)).size<2)continue;
 const ranked=owners.map(file=>{
  const own=records.filter(r=>r.file===file),important=Math.max(...own.map(r=>Number(r.important)));
  return {file,important,order:files.indexOf(file),last:Math.max(...own.filter(r=>Number(r.important)===important).map(r=>r.seq))};
 }).sort((a,b)=>b.important-a.important||b.order-a.order||b.last-a.last);
 plans.push({key,winner:ranked[0].file,losers:ranked.slice(1).map(r=>r.file),records});
}
const removals=new Map(files.map(file=>[file,[]]));
for(const plan of plans)for(const record of plan.records)if(plan.losers.includes(record.file))removals.get(record.file).push(record);
if(process.argv.includes("--fix")){
 for(const file of files){
  let css=contents[file];
  for(const range of removals.get(file).sort((a,b)=>b.start-a.start))css=css.slice(0,range.start)+css.slice(range.end);
  if(css!==contents[file])writeFileSync(new URL(file,root),css);
 }
 console.log("Removed losing declarations:",[...removals].map(([file,list])=>({file,count:list.length})));
}
console.log("CHAOSPHERE CASCADE AUDIT:",plans.length,"conflicting selector/property groups,",[...removals.values()].reduce((n,x)=>n+x.length,0),"losing declarations.");
if(plans.length&&!process.argv.includes("--fix"))process.exitCode=1;
