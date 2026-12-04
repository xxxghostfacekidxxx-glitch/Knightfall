import test from "node:test";
import assert from "node:assert/strict";
import {buildPreviewSql,parseUserId,parseWranglerResults} from "./account-deletion-preview.mjs";

test("preview accepts only positive safe integer user IDs",()=>{
 assert.equal(parseUserId("42"),42);
 for(const value of ["0","-1","1.5","abc","",null])assert.throws(()=>parseUserId(value));
 assert.throws(()=>parseUserId("9007199254740992"),/safe integer/);
});

test("preview SQL checks numeric candidate fields only and contains SELECTs only",()=>{
 const sql=buildPreviewSql(42,[
  {table:"users",column:"id",type:"INTEGER"},
  {table:"profile_layouts",column:"user_id",type:"INTEGER"},
  {table:"chaos_knowledge_candidates",column:"reviewed_by",type:"TEXT"}
 ]);
 assert.equal(sql.split(" UNION ALL ").length,2);
 assert.match(sql,/SELECT 'users' AS table_name,'id' AS column_name,COUNT\(\*\) AS matching_rows FROM users WHERE id=42/);
 assert.doesNotMatch(sql,/reviewed_by/);
 assert.doesNotMatch(sql,/DELETE|UPDATE|INSERT|DROP/i);
});

test("preview rejects identifiers that do not come from the schema allowlist",()=>{
 assert.throws(()=>buildPreviewSql(42,[{table:"users; DROP TABLE users",column:"id",type:"INTEGER"}]),/unsafe SQL identifier/);
});

test("production snapshot builds one count query per numeric candidate field",()=>{
 const sql=buildPreviewSql(42);
 assert.equal(sql.split(" UNION ALL ").length,125);
 assert.match(sql,/ORDER BY table_name,column_name$/);
});

test("Wrangler JSON output is normalized without exposing row contents",()=>{
 const output=JSON.stringify({result:[{results:[{table_name:"users",column_name:"id",matching_rows:1},{table_name:"profile_layouts",column_name:"user_id",matching_rows:0}]}]});
 assert.deepEqual(parseWranglerResults(output),[
  {table_name:"users",column_name:"id",matching_rows:1},
  {table_name:"profile_layouts",column_name:"user_id",matching_rows:0}
 ]);
});
