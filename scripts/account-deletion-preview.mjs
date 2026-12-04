import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";

const inventory=JSON.parse(readFileSync(new URL("./account-deletion-candidates.json",import.meta.url),"utf8"));
const backendDir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../backend");

export function parseUserId(value){
 const text=String(value??"");
 if(!/^[1-9][0-9]*$/.test(text))throw new TypeError("Provide a positive integer user ID.");
 const id=Number(text);
 if(!Number.isSafeInteger(id))throw new RangeError("User ID is outside the safe integer range.");
 return id;
}

export function buildPreviewSql(userId,candidates=inventory.candidate_columns){
 const id=parseUserId(userId);
 const rows=candidates.filter(item=>/^(INTEGER|REAL|NUMERIC)$/.test(String(item.type).toUpperCase()));
 if(!rows.length)throw new Error("No numeric ownership fields are available for preview.");
 const selects=rows.map(item=>{
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(item.table)||!/^[A-Za-z_][A-Za-z0-9_]*$/.test(item.column)){
   throw new TypeError("Inventory contains an unsafe SQL identifier.");
  }
  return "SELECT '"+item.table+"' AS table_name,'"+item.column+"' AS column_name,COUNT(*) AS matching_rows FROM "+item.table+" WHERE "+item.column+"="+id;
 });
 return selects.join(" UNION ALL ")+" ORDER BY table_name,column_name";
}

function collectRows(value,out=[]){
 if(Array.isArray(value)){
  for(const item of value)collectRows(item,out);
  return out;
 }
 if(!value||typeof value!=="object")return out;
 if(Array.isArray(value.results)){
  if(value.results.every(row=>row&&typeof row==="object"&&"table_name" in row))out.push(...value.results);
  else collectRows(value.results,out);
 }
 for(const [key,item] of Object.entries(value)){
  if(key!=="results")collectRows(item,out);
 }
 return out;
}

export function parseWranglerResults(output){
 const parsed=JSON.parse(output);
 const rows=collectRows(parsed);
 if(!rows.length)throw new Error("Wrangler returned no account deletion preview rows.");
 return rows.map(row=>({table_name:String(row.table_name),column_name:String(row.column_name),matching_rows:Number(row.matching_rows||0)}));
}

export function runAccountDeletionPreview(argv=process.argv.slice(2),env=process.env){
 const userIndex=argv.indexOf("--user-id");
 if(userIndex<0||!argv[userIndex+1])throw new Error("Usage: node scripts/account-deletion-preview.mjs --user-id <positive-id> [--database knightfall-forum] [--remote]");
 const userId=parseUserId(argv[userIndex+1]);
 const dbIndex=argv.indexOf("--database");
 const database=dbIndex>=0?argv[dbIndex+1]:"knightfall-forum";
 if(!database||!/^[A-Za-z0-9_-]+$/.test(database))throw new TypeError("Invalid D1 database name.");
 const remote=argv.includes("--remote");
 if(remote&&!env.CLOUDFLARE_API_TOKEN)throw new Error("CLOUDFLARE_API_TOKEN is required for --remote.");
 const sql=buildPreviewSql(userId);
 const args=["wrangler","d1","execute",database,"--command",sql,"--json",remote?"--remote":"--local"];
 const output=execFileSync("npx",args,{cwd:backendDir,encoding:"utf8",stdio:["ignore","pipe","pipe"],env});
 const rows=parseWranglerResults(output);
 const matches=rows.filter(row=>row.matching_rows>0);
 const report={
  mode:remote?"remote-read-only":"local-read-only",
  database,
  target_user_id:userId,
  inventory_snapshot:inventory.snapshot,
  numeric_fields_checked:rows.length,
  matching_fields:matches.length,
  total_matching_rows:matches.reduce((sum,row)=>sum+row.matching_rows,0),
  matches
 };
 process.stdout.write(JSON.stringify(report,null,2)+"\n");
 return report;
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 try{runAccountDeletionPreview();}catch(error){process.stderr.write(String(error?.stack||error)+"\n");process.exitCode=1;}
}
