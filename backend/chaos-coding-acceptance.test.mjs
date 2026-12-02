import test from "node:test";
import assert from "node:assert/strict";
import {codingTasks,scoreCodingCandidates} from "./chaos-coding-acceptance.mjs";
import {verifyControlJavaScript} from "./chaos-forge-javascript-control.mjs";
import {runLogic} from "./chaos-forge-logic.mjs";

const reference={
 "stock-reorder-js":"function solve(stock,target) { let need=target-stock; if (need<0) { need=0; } return need; }",
 "metering-js":"function solve(n,rate) { let cost=0; for (let i=0; i<n; i++) { cost+=rate; } return cost; }",
 "shift-remainder-js":"function solve(offset,length) { return offset%length; }",
 "weighted-squares-py":"def solve(n,weight):\n    total = 0\n    for i in range(n):\n        total += weight*i**2\n    return total",
 "discount-threshold-py":"def solve(amount,threshold,rate):\n    due = amount\n    if amount >= threshold:\n        due = amount*(1-rate)\n    return due",
 "rate-balance-py":"def solve(balance,payment):\n    remaining = balance-payment\n    if remaining < 0:\n        remaining = 0\n    return remaining",
};

test("separate public prompts and scoring cases; reference scripts pass all 31 checks",()=>{
 const prompts=codingTasks();
 assert.equal(prompts.length,6);
 assert.ok(prompts.every(row=>!Object.hasOwn(row,"tests")&&row.prompt.includes("solve(")));
 const r=scoreCodingCandidates(reference);
 assert.equal(r.tasksPassed,6);assert.equal(r.cases,31);assert.equal(r.casesPassed,31);
});

test("plausible but wrong scripts do not pass threshold, order, or sign edge cases",()=>{
 const r=scoreCodingCandidates({
  ...reference,
  "stock-reorder-js": "function solve(stock,target) { return target-stock; }",
  "shift-remainder-js":"function solve(offset,length) { return (offset%length+length)%length; }",
  "discount-threshold-py":"def solve(amount,threshold,rate):\n    due = amount\n    if amount > threshold:\n        due = amount*(1-rate)\n    return due",
 });
 assert.equal(r.tasksPassed,3);
 for(const id of ["stock-reorder-js","shift-remainder-js","discount-threshold-py"]){
  const row=r.results.find(row=>row.id===id);
  assert.equal(row.status,"wrong");assert.ok(row.passed>0);
 }
});

test("syntax, unsupported nonnumeric forms, missing entries, and wrong entrypoints never pass",()=>{
 const r=scoreCodingCandidates({
  "stock-reorder-js":"function solve(stock,target) { return Math.max(0,target-stock); }",
  "metering-js":"function notsolve(n,rate) { return 0; }",
  "shift-remainder-js":"function solve(offset,length) {",
 });
 for(const [i,status] of ["outside-subset","wrong-entry","outside-subset","missing"].entries())assert.equal(r.results[i].status,status);
 assert.equal(r.tasksPassed,0);
 assert.throws(()=>scoreCodingCandidates({typo:"function solve() {}"}),/Unknown task ID/);
});

test("the Forge verification path handles empty and fractional JavaScript bounds without lifting the cap",()=>{
 const source=reference["metering-js"];
 const examples=[{values:[-3,2],expected:0},{values:[1.75,2],expected:4},{values:[3,4],expected:12}];
 const r=verifyControlJavaScript({source,fields:["n","rate"],examples});
 assert.equal(r.tests.length,3);
 assert.equal(runLogic(r.program,[1000,1]),1000);
 assert.throws(()=>runLogic(r.program,[1000.01,1]),/Loop count/);
});
