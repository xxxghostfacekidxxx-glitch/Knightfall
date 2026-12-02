// Original bounded reasoning operations; no neural inference, DB, network, eval, or writes.
const MAX=896, LIMIT=64;
const ORD=Object.freeze({first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10});
const smallInt=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e9;
const fail=()=>{throw Error('Unsupported or invalid reasoning input.');};
function words(text){if(typeof text!=="string"||!text.trim()||text.length>MAX)fail();const a=text.trim().split(/\s+/u);if(a.length>LIMIT)fail();return a;}
function numbers(a){if(!Array.isArray(a)||!a.length||a.length>LIMIT||!a.every(smallInt))fail();return a;}
function list(a){if(!Array.isArray(a)||!a.length||a.length>LIMIT||!a.every(x=>typeof x==='string'&&x.trim()&&x.length<=128))fail();return a;}
function position(n,size){if(!Number.isSafeInteger(n)||n<1||n>size)fail();return n-1;}
function checked(n){if(!Number.isSafeInteger(n))fail();return n;}
function keys(s,expected){if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).sort().join('|')!==expected.split(' ').sort().join('|'))fail();}
export function executeReasoning(s){
 if(!s||typeof s.op!=='string')fail();
 switch(s.op){
 case 'reverse-words':keys(s,'op text');return words(s.text).reverse().join(' ');
 case 'count-letters':keys(s,'op text');words(s.text);return String([...s.text.normalize('NFC')].filter(c=>/\p{L}/u.test(c)).length);
 case 'initials':keys(s,'op text');return words(s.text).map(w=>[...w][0].toUpperCase()).join('');
 case 'item':{keys(s,'op items index');const a=list(s.items);return a[position(s.index,a.length)];}
 case 'rank':{keys(s,'op values index order');const a=numbers(s.values).slice();if(!['asc','desc'].includes(s.order))fail();a.sort((x,y)=>s.order==='asc'?x-y:y-x);return String(a[position(s.index,a.length)]);}
 case 'next':{keys(s,'op values');const a=numbers(s.values);if(a.length<3)fail();const d=a[1]-a[0];if(!a.slice(1).every((v,i)=>v-a[i]===d))fail();return String(checked(a.at(-1)+d));}
 case 'sum':keys(s,'op values');return String(numbers(s.values).reduce((a,b)=>checked(a+b),0));
 case 'product':keys(s,'op values');return String(numbers(s.values).reduce((a,b)=>checked(a*b),1));
 default:fail();
 }
}
function commaNumbers(s){if(!/^-?\d+(?:\s*,\s*-?\d+)*$/.test(s))fail();return s.split(',').map(Number);}
function natural(s){let m;
 if((m=s.match(/^reverse (?:the order of (?:these |the )?)?(?:words|(?:two|three|four|five|six) words)(?:\. Answer only with the reordered words)?\s*:\s*([^\n]+)$/i)))return {op:'reverse-words',text:m[1]};
 if((m=s.match(/^(?:count (?:the )?letters in|return only the number of letters in the word)\s+["']?([\p{L}\p{M}]+)["']?\.?$/iu)))return {op:'count-letters',text:m[1]};
 if((m=s.match(/^(?:initials of|output just the initials of the phrase)\s+([\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)*)(?:, in uppercase with no spaces)?\.?$/iu)))return {op:'initials',text:m[1]};
 if((m=s.match(/^(?:return|reply with|select) (?:just |the )?(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) item(?: only)?\s*:\s*([^\n]+?)\.?$/i)))return {op:'item',index:ORD[m[1].toLowerCase()],items:m[2].split(',').map(x=>x.trim())};
 if((m=s.match(/^from the list (-?\d+(?:\s*,\s*-?\d+)+), return (?:just )?the (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) (smallest|largest) number\.?$/i)))return {op:'rank',values:commaNumbers(m[1]),index:ORD[m[2].toLowerCase()],order:m[3].toLowerCase()==='smallest'?'asc':'desc'};
 if((m=s.match(/^next (?:number|term) in (?:the )?sequence\s*:\s*(-?\d+(?:\s*,\s*-?\d+)+)\.?$/i)))return {op:'next',values:commaNumbers(m[1])};
 if((m=s.match(/^(sum|product)\s*:\s*(-?\d+(?:\s*,\s*-?\d+)*)\.?$/i)))return {op:m[1].toLowerCase(),values:commaNumbers(m[2])};
 return null;
}
export function nativeReasoningReply(question){
 if(typeof question!=='string'||!question.trim()||new TextEncoder().encode(question).length>MAX)return null;
 const s=question.trim(),explicit=s.match(/^reason\s*:\s*([\s\S]+)$/i);let plan;
 const base={method:'chaos-native-reasoning',route:'native-reasoning',checkpoint:null,externalInference:false,neuralGeneration:false,experimental:false,fallback:false};
 try{plan=explicit?JSON.parse(explicit[1]):natural(s);if(!plan)return null;return {...base,answer:executeReasoning(plan),operation:plan.op,status:'computed'};}
 catch{return explicit?{...base,answer:'That operation is unsupported or the input is invalid.',status:'invalid-input'}:null;}
}
