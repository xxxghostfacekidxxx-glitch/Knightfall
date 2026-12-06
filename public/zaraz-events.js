(()=>{"use strict";
const KEY="kf:optional-analytics-consent";
const allowed=new Set(["page_view","creator_image_upload","call_started","call_joined","call_ended","arcade_opened"]);
function consent(){try{return localStorage.getItem(KEY)==="granted"}catch{return false}}
function clean(value){return String(value||"").replace(/[^a-z0-9_./-]/gi,"").slice(0,120)}
function track(name,properties={}){if(!consent()||!allowed.has(name)||!window.zaraz||typeof window.zaraz.track!=="function")return false;const safe={};if(name==="page_view")safe.path=clean(location.pathname);if(typeof properties.feature==="string")safe.feature=clean(properties.feature);if(typeof properties.action==="string")safe.action=clean(properties.action);window.zaraz.track("knightfall_"+name,safe);return true}
function setConsent(value){try{localStorage.setItem(KEY,value?"granted":"denied")}catch{}if(value)track("page_view");return value}
window.KnightfallAnalytics=Object.freeze({track,setConsent,hasConsent:consent});
if(consent())track("page_view");
})();