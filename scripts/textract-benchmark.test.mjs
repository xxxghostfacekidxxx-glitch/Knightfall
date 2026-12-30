import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,writeFile,readFile,rm,symlink} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";

const runner=path.resolve("scripts/textract-benchmark.mjs");
async function fixture(t){
 const root=await mkdtemp(path.join(os.tmpdir(),"scribe-benchmark-"));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await writeFile(path.join(root,"sample.txt"),"Hello world");
 await writeFile(path.join(root,"gold.txt"),"Hello world");
 await writeFile(path.join(root,"near-gold.txt"),"Hello wurld");
 return root;
}
test("Scribe benchmark reports exact match and zero CER/WER",async t=>{
 const root=await fixture(t),manifest=path.join(root,"manifest.json"),report=path.join(root,"report.json");
 await writeFile(manifest,JSON.stringify([{id:"exact",file:"sample.txt",truth:"gold.txt"}]));
 const run=spawnSync(process.execPath,[runner,manifest,"--json",report],{encoding:"utf8"});
 assert.equal(run.status,0,run.stderr||run.stdout);
 const result=JSON.parse(await readFile(report,"utf8"));
 assert.equal(result.sampleCount,1);
 assert.equal(result.results[0].exact,true);
 assert.equal(result.results[0].cer,0);
 assert.equal(result.results[0].wer,0);
});
test("Scribe benchmark exposes character and word errors",async t=>{
 const root=await fixture(t),manifest=path.join(root,"manifest.json"),report=path.join(root,"report.json");
 await writeFile(manifest,JSON.stringify([{id:"near",file:"sample.txt",truth:"near-gold.txt"}]));
 const run=spawnSync(process.execPath,[runner,manifest,"--json",report],{encoding:"utf8"});
 assert.equal(run.status,0,run.stderr||run.stdout);
 const result=JSON.parse(await readFile(report,"utf8"));
 assert.equal(result.results[0].exact,false);
 assert.ok(result.results[0].cer>0);
 assert.ok(result.results[0].wer>0);
});
test("Scribe benchmark rejects corpus paths outside the manifest directory",async t=>{
 const root=await fixture(t),manifest=path.join(root,"manifest.json");
 await writeFile(manifest,JSON.stringify([{id:"escape",file:"../outside.txt",truth:"gold.txt"}]));
 const run=spawnSync(process.execPath,[runner,manifest],{encoding:"utf8"});
 assert.notEqual(run.status,0);
 assert.match(run.stderr,/paths must remain inside/);
});

test("Scribe benchmark compares external engine output against the same gold text",async t=>{
 const root=await fixture(t),manifest=path.join(root,"manifest.json"),report=path.join(root,"report.json");
 await writeFile(path.join(root,"tika.txt"),"Hello wurld");
 await writeFile(manifest,JSON.stringify([{
  id:"comparison",file:"sample.txt",truth:"gold.txt",
  competitors:{"Apache Tika":"tika.txt"}
 }]));
 const run=spawnSync(process.execPath,[runner,manifest,"--json",report],{encoding:"utf8"});
 assert.equal(run.status,0,run.stderr||run.stdout);
 const result=JSON.parse(await readFile(report,"utf8"));
 assert.equal(result.engines.scribe.meanCER,0);
 assert.ok(result.engines["Apache Tika"].meanCER>0);
 assert.ok(result.results[0].competitors["Apache Tika"].wer>0);
});

test("Scribe benchmark rejects symlinks that escape the private corpus",async t=>{
 const root=await fixture(t),manifest=path.join(root,"manifest.json");
 const outside=path.join(os.tmpdir(),"scribe-outside-"+path.basename(root)+".txt");
 await writeFile(outside,"secret outside corpus");
 t.after(()=>rm(outside,{force:true}));
 await symlink(outside,path.join(root,"linked.txt"));
 await writeFile(manifest,JSON.stringify([{id:"symlink-escape",file:"linked.txt",truth:"gold.txt"}]));
 const run=spawnSync(process.execPath,[runner,manifest],{encoding:"utf8"});
 assert.notEqual(run.status,0);
 assert.match(run.stderr,/including through symlinks/);
});
