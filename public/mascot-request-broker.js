/* Shared, page-local reads. Never persists account data or caches mutations. */
(()=>{'use strict';
const origin='https://api.ash-fall.com',pending=new Map(),cache=new Map(),versions=new Map();
const paths=new Set(['/api/mascot-pets/catalog','/api/mascot-pets/me','/api/mascot-pets/adventures','/api/mascot-pets/passport','/api/mascot-pets/arena','/api/mascot-pets/provisions']);
function invalidate(path){versions.set(path,(versions.get(path)||0)+1);cache.delete(path);pending.delete(path)}
async function get(path){
 if(!paths.has(path))throw Error('Unsupported shared pet read');
 const now=Date.now(),saved=cache.get(path);if(saved&&saved.until>now)return saved.value;
 if(pending.has(path))return pending.get(path);
 const version=versions.get(path)||0;
 const task=(async()=>{
  const res=await fetch(origin+path,{credentials:'include',cache:'no-store'});
  const value=await res.json().catch(()=>({}));
  if(!res.ok){const e=Error(value.error||'Sanctuary unavailable');e.code=e.status=res.status;if(res.status===401)for(const p of paths)invalidate(p);throw e}
  if((versions.get(path)||0)===version)cache.set(path,{value,until:Date.now()+(path.endsWith('/catalog')?300000:1500)});
  return value;
 })();
 pending.set(path,task);
 try{return await task}finally{if(pending.get(path)===task)pending.delete(path)}
}
function clear(){for(const path of paths)invalidate(path)}
// Only load secondary panels when they approach the viewport. Changes mark
// them dirty instead of immediately reading the database in the background.
function visiblePanel(root,refresh){
 let visible=false,dirty=true,running=false;
 async function flush(){
  if(!visible||document.hidden||!dirty||running)return;
  dirty=false;running=true;
  try{await refresh()}finally{running=false;if(dirty&&visible&&!document.hidden)void flush()}
 }
 const changed=()=>{dirty=true;void flush()};
 if(typeof IntersectionObserver==='function'){
  const observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);void flush()},{rootMargin:'180px'});
  observer.observe(root);
 }else{visible=true;void flush()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void flush()});
 return changed;
}
// Register before feature listeners. A completed mutation invalidates snapshots
// before any dependent refresh. A single synchronous event fans out to readers.
document.addEventListener('sanctuary-changed',()=>{for(const path of paths)if(!path.endsWith('/catalog'))invalidate(path)});
window.addEventListener('pagehide',clear);
window.KnightfallPetReads=Object.freeze({get,clear,visiblePanel,paths:Object.freeze([...paths])});
})();
