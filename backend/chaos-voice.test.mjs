import test from 'node:test';
import assert from 'node:assert/strict';
import { chaosReplyGuidance, CHAOS_CONVERSATION_VOICE } from './chaos-voice.mjs';

test('ordinary conversation stays brief without clipping the reply', () => {
  for (const message of ['hey', 'rough day', 'what do you think of this lyric?', 'can you help debug my code?']) {
    assert.match(chaosReplyGuidance(message), /one to three short sentences/);
    assert.match(chaosReplyGuidance(message), /complete the actual task/);
  }
});
test('explicit depth requests allow complete explanations and code', () => {
  for (const message of ['Explain this in detail', 'Give me complete code', 'Walk me through it step-by-step']) {
    assert.match(chaosReplyGuidance(message), /user requested detail/);
  }
});
test('later explicit length corrections take precedence', () => {
  assert.match(chaosReplyGuidance('Explain in detail. Actually, keep it short.'), /explicitly wants brevity/);
  assert.match(chaosReplyGuidance('Short answer? Actually give a full explanation.'), /user requested detail/);
  assert.match(chaosReplyGuidance('Answer in one sentence'), /honor a one-sentence request/);
});


test("Miss Chaos can socialize naturally while preserving privacy and explicit action consent",()=>{
 assert.match(CHAOS_CONVERSATION_VOICE,/SOCIAL COMPANION/);
 assert.match(CHAOS_CONVERSATION_VOICE,/welcoming newcomers/);
 assert.match(CHAOS_CONVERSATION_VOICE,/never impersonate a member/i);
 assert.match(CHAOS_CONVERSATION_VOICE,/CONSENT BEFORE SOCIAL ACTIONS/);
 assert.match(CHAOS_CONVERSATION_VOICE,/verified success result/);
});
test("Miss Chaos gives honest site navigation guidance rather than pretending to click",()=>{
 assert.match(CHAOS_CONVERSATION_VOICE,/SITE COMPANION/);
 assert.match(CHAOS_CONVERSATION_VOICE,/A page link means navigation guidance/);
 assert.match(CHAOS_CONVERSATION_VOICE,/cannot see their screen/);
});
