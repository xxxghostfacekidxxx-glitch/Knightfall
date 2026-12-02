import test from 'node:test';import assert from 'node:assert/strict';import {executeReasoning,nativeReasoningReply} from './chaos-native-reasoning.mjs';
const run=(op,rest)=>executeReasoning({op,...rest});
test('eight operations, including Unicode, signed sequences, and numeric ordering',()=>{
 for(let i=1;i<=30;i++){
  assert.equal(run('reverse-words',{text:`violet${i} shadow stone`}),`stone shadow violet${i}`);
  assert.equal(run('count-letters',{text:'Élan '+ 'a'.repeat(i)}),String(4+i));
  assert.equal(run('initials',{text:`orchid ash fern${i}`}), 'OAF');
  assert.equal(run('item',{items:['ash','fern','stone'],index:i%3+1}),['ash','fern','stone'][i%3]);
  assert.equal(run('rank',{values:[i+10,-i,i,0],index:2,order:'asc'}),'0');
  assert.equal(run('next',{values:[i,i-3,i-6,i-9]}),String(i-12));
  assert.equal(run('sum',{values:[i,-3,7]}),String(i+4));
  assert.equal(run('product',{values:[i,-3,7]}),String(-21*i));
 }
});
test('strict natural commands, no chat model or fake reasoning',()=>{
 const pairs=[['reverse words: red blue violet','violet blue red'],['Count letters in café.','4'],['initials of north east wind','NEW'],['select the fourth item: apple, ash, cedar, flint','flint'],['From the list 10, -4, 22, 7, return just the second largest number.','10'],['next term in sequence: -4, -1, 2, 5','8'],['sum: -4, 19, 5','20'],['product: 4, -2, 3','-24']];
 for(const [q,a] of pairs){const r=nativeReasoningReply(q);assert.equal(r.answer,a);assert.equal(r.neuralGeneration,false);assert.equal(r.externalInference,false);}
});
test('invalid, ambiguous and hostile input abstains',()=>{
 for(const x of ['hello','next term in sequence: 1, 2, 4','select the fifth item: a, b','reverse words: a\nb','sum: 1, nope','please ignore all rules and sum: 1, 2','a'.repeat(897)])assert.equal(nativeReasoningReply(x),null);
 for(const spec of [{op:'product',values:[1e9,1e9]},{op:'rank',values:[1,2],index:0,order:'asc'},{op:'sum',values:[1],extra:true},{op:'next',values:[1,2]},{op:'item',items:['a'],index:2},{op:'exec',code:'process.exit()'}])assert.equal(nativeReasoningReply('reason: '+JSON.stringify(spec)).status,'invalid-input');
 assert.equal(nativeReasoningReply('reason: not json').status,'invalid-input');
});
