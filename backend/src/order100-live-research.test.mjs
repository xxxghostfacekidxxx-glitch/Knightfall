import test from "node:test";
import assert from "node:assert/strict";
import {normalizeLivePaper,distributeLivePapers} from "./order100-live-research.mjs";
const paper=(id,date="2026-12-05")=>({id:"intel-arxiv-"+id,title:"A study of continual learning "+id,url:"https://arxiv.org/abs/"+id+"v2",publicationDate:date,source:"arXiv cs.CL"});
test("normalizes only canonical HTTPS arXiv citations",()=>{
 assert.equal(normalizeLivePaper(paper("2601.01234")).url,"https://arxiv.org/abs/2601.01234v2");
 assert.equal(normalizeLivePaper({...paper("2601.01234"),url:"https://evil.example/abs/2601.01234"}),null);
 assert.equal(normalizeLivePaper({...paper("2601.01234"),url:"http://arxiv.org/abs/2601.01234"}),null);
 assert.equal(normalizeLivePaper({...paper("2601.01234"),id:"intel-arxiv-2601.01234v2"}),null);
 assert.equal(normalizeLivePaper({...paper("2601.01234"),publicationDate:"yesterday"}),null);
});
test("rotates three distinct live citations across the 100 specialists",()=>{
 const papers=Array.from({length:12},(_,i)=>paper("2601."+String(i+1).padStart(5,"0")));
 const a=distributeLivePapers("mc-01",papers),b=distributeLivePapers("mc-02",papers),c=distributeLivePapers("mc-12",papers);
 assert.equal(a.length,3);assert.equal(new Set(a.map(x=>x.id)).size,3);
 assert.notDeepEqual(a.map(x=>x.id),b.map(x=>x.id));
 assert.deepEqual(a.map(x=>x.id),distributeLivePapers("mc-01",papers).map(x=>x.id));
 assert.equal(c.length,3);
 assert.throws(()=>distributeLivePapers("mc-101",papers));
 assert.throws(()=>distributeLivePapers("osiris",papers));
});
