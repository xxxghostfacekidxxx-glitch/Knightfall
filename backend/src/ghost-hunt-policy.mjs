const OFFICIAL_HOSTS=Object.freeze(["iowacourts.gov","iowacourts.state.ia.us","iowa.gov","dps.iowa.gov","legis.iowa.gov","sos.iowa.gov","iowacriminalhistory.iowa.gov","polkcountyiowa.gov","co.polk.ia.us","uscourts.gov","justice.gov","fbi.gov"]);
const MAX_SOURCE_URL=1000;
const SOURCE_TYPES=new Set(["court-record","official-public-notice","agency-provided-reference","other-public-record"]);
export const GHOST_HUNT_CAPABILITIES=Object.freeze({
 id:"ghost-hunt",
 // The sole owner-facing role label is Lord Vader; this policy is not delegated to Inquisitor.
 visibility:"Lord-Vader-only",
 mode:"case evidence and source provenance",
 features:["public web discovery for self-search of published mentions, organizations, businesses, public agencies, and public projects","official-source host screening","source-reference validation","timestamp normalization","source-linked report assembly with unverified-lead labels"],
 integrations:{agencyLocationFeed:{available:false,requires:"documented agency/vendor API, case-scoped authorization, and provider-side audit controls"}},
 prohibited:["private-person dossier building or identity correlation","covert personal-device tracking","phone or account geolocation","IP-based person locating","credential or account access","facial recognition or biometric identification","bulk person-search or cross-platform identity correlation"],
 persistence:"disabled until a separately reviewed encrypted-storage and retention design is approved",
 externalDisclosure:true,
 externalDisclosureDetails:"Only the bounded search phrase and selected scope are sent to DuckDuckGo, or to Bing RSS if DuckDuckGo serves a challenge page; report text and evidence references are not sent."
});
const cleanText=(value,max,label)=>{if(typeof value!=="string")return "";const text=value.trim();if(text.length>max)throw Error(label+" is too long.");return text;};
export function validateGhostHuntEvidenceReference(input){
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Evidence reference must be an object.");
 const allowedKeys=new Set(["sourceUrl","sourceType","observedAt","publishedAt"]);
 if(Object.keys(input).some(key=>!allowedKeys.has(key)))throw Error("Unexpected fields are not accepted.");
 const rawSourceUrl=typeof input.sourceUrl==="string"?input.sourceUrl.trim():"";
 if(!rawSourceUrl||rawSourceUrl.length>MAX_SOURCE_URL)throw Error("A bounded public source URL is required.");
 const sourceUrl=rawSourceUrl;
 if(!sourceUrl)throw Error("A bounded public source URL is required.");
 let url;try{url=new URL(sourceUrl);}catch{throw Error("Invalid source URL.");}
 if(url.protocol!=="https:"||url.username||url.password||url.port||url.hash)throw Error("Use a clean HTTPS source URL without embedded credentials, custom ports, or fragments.");
 const host=url.hostname.toLowerCase().replace(/^www\./,"");
 if(!OFFICIAL_HOSTS.includes(host))throw Error("Source host is not on the approved official-source list.");
 const sourceType=cleanText(input.sourceType,40,"Source type");
 if(!SOURCE_TYPES.has(sourceType))throw Error("Unsupported source type.");
 const observedAt=cleanText(input.observedAt,40,"Observation timestamp");
 if(!observedAt||!Number.isFinite(Date.parse(observedAt)))throw Error("A valid source observation timestamp is required.");
 const publishedAt=cleanText(input.publishedAt,40,"Publication timestamp");
 if(publishedAt&&!Number.isFinite(Date.parse(publishedAt)))throw Error("Invalid publication timestamp.");
 url.search="";
 return Object.freeze({
  sourceUrl:url.toString(),
  sourceHost:host,
  sourceType,
  observedAt:new Date(observedAt).toISOString(),
  publishedAt:publishedAt?new Date(publishedAt).toISOString():null,
  verification:"unverified",
  reviewRequired:true,
  note:"This records source provenance only. It does not identify a person, establish a current location, or authorize action."
 });
}


function canonicalEvidence(evidence){
 return JSON.stringify({sourceUrl:evidence.sourceUrl,sourceHost:evidence.sourceHost,sourceType:evidence.sourceType,observedAt:evidence.observedAt,publishedAt:evidence.publishedAt});
}
export async function fingerprintGhostHuntEvidenceReference(input,cryptoProvider=globalThis.crypto){
 const evidence=validateGhostHuntEvidenceReference(input);
 if(!cryptoProvider?.subtle?.digest)throw Error("SHA-256 fingerprinting is unavailable in this runtime.");
 const digest=await cryptoProvider.subtle.digest("SHA-256",new TextEncoder().encode(canonicalEvidence(evidence)));
 const hex=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
 return Object.freeze({evidence,integrity:Object.freeze({algorithm:"SHA-256",digest:hex,canonicalization:"ghost-hunt-evidence-v1",stored:false})});
}
export async function verifyGhostHuntEvidenceFingerprint(input,expectedDigest,cryptoProvider=globalThis.crypto){
 if(typeof expectedDigest!=="string"||! /^[a-f0-9]{64}$/i.test(expectedDigest))return false;
 try{const result=await fingerprintGhostHuntEvidenceReference(input,cryptoProvider);return result.integrity.digest===expectedDigest.toLowerCase();}catch{return false;}
}
