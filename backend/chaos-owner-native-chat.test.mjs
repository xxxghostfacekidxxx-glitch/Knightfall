import test from 'node:test';
import assert from 'node:assert/strict';
import {ownerNativeChatReply} from './chaos-owner-native-chat.mjs';
const normal={companionMode:'owner',hasImage:false,standalone:false,forgeIntent:false,explicitIndependent:false,message:'sum: 13, 24, -8'};
test('ordinary verified owner chat uses independent exact computation',()=>{
 const r=ownerNativeChatReply(normal);assert.equal(r.answer,'29');assert.equal(r.externalInference,false);assert.equal(r.neuralGeneration,false);assert.equal(r.route,'native-reasoning');
 assert.equal(ownerNativeChatReply({...normal,message:'initials of neon black cathedral'}).answer,'NBC');
 assert.equal(ownerNativeChatReply({...normal,message:'next number in sequence: 11, 15, 19',engine:'auto'}).answer,'23');
});
test('never switches partner, standard, photo, explicit engine or forge routes',()=>{
 for(const changes of [{companionMode:'standard'},{companionMode:'partner'},{companionMode:undefined},{hasImage:true},{standalone:true},{engine:'hosted'},{engine:'independent'},{engine:'standalone'},{forgeIntent:true},{explicitIndependent:true}])assert.equal(ownerNativeChatReply({...normal,...changes}),null);
});
test('unsupported casual chat and ambiguous input stay on the regular route',()=>{
 for(const message of ['How are you?', 'Tell me about Python', 'sum: 2, invalid', 'next term in sequence: 2, 4, 9'])assert.equal(ownerNativeChatReply({...normal,message}),null);
 assert.equal(ownerNativeChatReply({...normal,message:'reason: malformed'}).status,'invalid-input');
});
