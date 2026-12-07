import test from "node:test";
import assert from "node:assert/strict";
import { verifyGitHubActionsQaToken } from "./qa-oidc-auth.mjs";

test("QA OIDC verifier rejects malformed, unsigned, and untrusted tokens before network access", async () => {
  for (const token of ["", "not-a-jwt", "a.b.c", "x".repeat(13000)]) {
    await assert.rejects(() => verifyGitHubActionsQaToken(token, { fetchImpl: async () => { throw new Error("network must not be reached"); } }));
  }
});

test("QA OIDC trust policy is restricted to exact Knightfall main-branch workflows", async () => {
  const { privateKey, publicKey } = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1,0,1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", publicKey);
  jwk.kid = "qa-test-key";
  jwk.use = "sig";
  const now = 1800000000000;
  const baseClaims = {
    iss: "https://token.actions.githubusercontent.com", aud: "knightfall-qa-audit",
    repository: "xxxghostfacekidxxx-glitch/Knightfall", repository_id: "1301740258", repository_owner_id: "252952996", sub: "repo:xxxghostfacekidxxx-glitch/Knightfall:ref:refs/heads/main", ref: "refs/heads/main",
    workflow_ref: "xxxghostfacekidxxx-glitch/Knightfall/.github/workflows/authorization-audit.yml@refs/heads/main",
    event_name: "workflow_dispatch", iat: Math.floor(now / 1000) - 5, exp: Math.floor(now / 1000) + 240
  };
  const encode = value => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value)))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
  const sign = async claims => {
    const h=encode({alg:"RS256",typ:"JWT",kid:"qa-test-key"}),p=encode(claims),input=h+"."+p;
    const signature=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",privateKey,new TextEncoder().encode(input));
    const s=btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
    return input+"."+s;
  };
  const fetchImpl=async()=>new Response(JSON.stringify({keys:[jwk]}),{status:200,headers:{"content-type":"application/json"}});
  const accepted=await verifyGitHubActionsQaToken(await sign(baseClaims),{fetchImpl,now});
  assert.equal(accepted.repository,baseClaims.repository);
  const immutable=await verifyGitHubActionsQaToken(await sign({...baseClaims,sub:"repo:xxxghostfacekidxxx-glitch@252952996/Knightfall@1301740258:ref:refs/heads/main"}),{fetchImpl,now});
  assert.equal(immutable.repository_id,baseClaims.repository_id);
  for(const claims of [
    {...baseClaims,repository:"attacker/other"},
    {...baseClaims,repository_id:"999999"},
    {...baseClaims,repository_owner_id:"999999"},
    {...baseClaims,sub:"repo:attacker/other:ref:refs/heads/main"},
    {...baseClaims,ref:"refs/heads/feature"},
    {...baseClaims,workflow_ref:baseClaims.workflow_ref.replace("authorization-audit","deploy-api")},
    {...baseClaims,event_name:"pull_request"},
    {...baseClaims,aud:"wrong-audience"},
    {...baseClaims,exp:Math.floor(now/1000)-1}
  ]) { const token=await sign(claims); await assert.rejects(()=>verifyGitHubActionsQaToken(token,{fetchImpl,now})); }
});
