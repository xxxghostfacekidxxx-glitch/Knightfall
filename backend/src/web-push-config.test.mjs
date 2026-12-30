import test from "node:test";
import assert from "node:assert/strict";
import {isWebPushConfigured} from "./web-push-config.js";

const configured={VAPID_PUBLIC_KEY:"public",VAPID_PRIVATE_KEY:"private",VAPID_SUBJECT:"mailto:admin@ash-fall.com"};

test("Web Push is available only when all three VAPID settings exist",()=>{
 assert.equal(isWebPushConfigured(configured),true);
 for(const key of Object.keys(configured)){
  const missing={...configured};delete missing[key];
  assert.equal(isWebPushConfigured(missing),false,key+" must be required");
  assert.equal(isWebPushConfigured({...configured,[key]:"   "}),false,key+" must not be blank");
 }
 assert.equal(isWebPushConfigured(null),false);
 assert.equal(isWebPushConfigured({}),false);
 assert.equal(isWebPushConfigured({...configured,VAPID_SUBJECT:"not-a-valid-subject"}),false);
});
