// Short-lived per-isolate read cache with in-flight request coalescing.
// Intended only for non-user-scoped dashboard snapshots; never cache authorization decisions.
export function createReadCache(ttlMs=15000,clock=()=>Date.now()){
 let value,expiresAt=0,pending=null;
 return async function read(load){
  const now=clock();
  if(value!==undefined&&now<expiresAt)return value;
  if(pending)return pending;
  const request=Promise.resolve().then(load);
  pending=request;
  try{
   const result=await request;
   value=result;
   expiresAt=clock()+ttlMs;
   return result;
  }catch(error){
   throw error;
  }finally{
   if(pending===request)pending=null;
  }
 };
}
