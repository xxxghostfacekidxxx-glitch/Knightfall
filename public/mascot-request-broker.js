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
// Register before feature listeners. A completed mutation invalidates snapshots
// before any dependent refresh. A single synchronous event fans out to readers.
document.addEventListener('sanctuary-changed',()=>{for(const path of paths)if(!path.endsWith('/catalog'))invalidate(path)});
window.addEventListener('pagehide',clear);
window.KnightfallPetReads=Object.freeze({get,clear,paths:Object.freeze([...paths])});
})();
