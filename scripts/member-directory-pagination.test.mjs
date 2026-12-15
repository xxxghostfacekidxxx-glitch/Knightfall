import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const html=read("public/members.html");
const js=read("public/members.js");
const css=read("public/members.css");

test("member directory requests one bounded page instead of crawling the full directory",()=>{
 assert.match(js,/const PAGE_SIZE = 50/);
 assert.match(js,/"&limit=" \+ PAGE_SIZE \+ "&offset=" \+ offset/);
 assert.doesNotMatch(js,/while\s*\(offset\s*<\s*10000\)/);
 assert.match(html,/id="load-more-members"/);
});

test("member directory pagination appends pages and preserves search filters",()=>{
 assert.match(js,/users = append \? users\.concat\(batch\) : batch/);
 assert.match(js,/loadMoreButton\.addEventListener\("click", loadMore\)/);
 assert.match(js,/load\(\{ append: true \}\)/);
 assert.match(js,/search\.addEventListener\("input"/);
 assert.match(js,/presenceFilter\.addEventListener\("change", render\)/);
 assert.match(js,/sortFilter\.addEventListener\("change", render\)/);
});

test("member directory cancels stale requests and announces pagination state",()=>{
 assert.match(js,/activeController\?\.abort\(\)/);
 assert.match(js,/currentRequest !== requestNumber/);
 assert.match(js,/paginationStatus\.textContent/);
 assert.match(js,/loadMoreButton\.disabled = true/);
 assert.match(css,/\.directory-pagination/);
 assert.doesNotThrow(()=>new vm.Script(js,{filename:"members.js"}));
});
