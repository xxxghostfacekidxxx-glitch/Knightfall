// Keep the broadcast queue index-backed and touch only tools without a broadcast receipt.
// The schema probe preserves safe behavior until the separately approved D1 migration lands.
// Once the marker exists, D1's partial index serves only the eligible pending queue.
export const SHARE_SQL="INSERT OR IGNORE INTO chaos_knowledge_software_broadcasts(tool_id,teacher_key,received_at) SELECT t.tool_id,t.agent_key,? FROM chaos_knowledge_tools t WHERE t.software_broadcasted_at IS NULL AND (t.agent_key GLOB 'mc-[0-9][0-9]' OR t.agent_key='mc-100') AND t.review_status<>'rejected' AND EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ORDER BY t.retrieved_at DESC,t.tool_id LIMIT 12";
export const MARK_SQL="UPDATE chaos_knowledge_tools SET software_broadcasted_at=? WHERE software_broadcasted_at IS NULL AND EXISTS(SELECT 1 FROM chaos_knowledge_software_broadcasts b WHERE b.tool_id=chaos_knowledge_tools.tool_id AND b.received_at=?)";
export const LEGACY_SHARE_SQL="INSERT OR IGNORE INTO chaos_knowledge_software_broadcasts(tool_id,teacher_key,received_at) SELECT t.tool_id,t.agent_key,? FROM chaos_knowledge_tools t WHERE (t.agent_key GLOB 'mc-[0-9][0-9]' OR t.agent_key='mc-100') AND t.review_status<>'rejected' AND NOT EXISTS(SELECT 1 FROM chaos_knowledge_software_broadcasts b WHERE b.tool_id=t.tool_id) AND EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ORDER BY t.retrieved_at DESC,t.tool_id LIMIT 12";
export async function shareSoftwareReferences(env,now=new Date().toISOString()){
 let markerAvailable=false;
 try{await env.DB.prepare("SELECT software_broadcasted_at FROM chaos_knowledge_tools LIMIT 0").run();markerAvailable=true;}catch{}
 if(!markerAvailable){const legacy=await env.DB.prepare(LEGACY_SHARE_SQL).bind(now).run();return Number(legacy.meta?.changes||0);}
 const result=await env.DB.batch([env.DB.prepare(SHARE_SQL).bind(now),env.DB.prepare(MARK_SQL).bind(now,now)]);
 return Number(result[0]?.meta?.changes||0);
}
export async function agentSoftwareReferences(env,key){if(!/^mc-(?:0[1-9]|[1-9][0-9]|100)$/.test(key))throw Error("Unknown agent");const r=await env.DB.prepare("SELECT t.tool_id,t.title,t.source,t.source_url,t.declared_license,t.version_hint,t.review_status,b.teacher_key,b.received_at FROM chaos_knowledge_software_broadcasts b JOIN chaos_knowledge_tools t ON t.tool_id=b.tool_id WHERE b.teacher_key<>? AND t.review_status<>'rejected' ORDER BY b.received_at DESC,t.tool_id LIMIT 50").bind(key).all();return r.results||[];}
