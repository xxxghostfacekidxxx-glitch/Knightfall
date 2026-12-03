/* One reviewed directory for Madhouse browsing, deep links and the composer.
 * Names are presentation only. Existing forum IDs own all archived threads. */
export const TOPIC_GROUPS = Object.freeze([
  ["start", "Start here"],
  ["interests", "Find your people"],
  ["worlds", "Worlds and deeper dives"]
]);
const topics = [
  ["community","Community","start",["introductions","welcome"]],
  ["general","General Discussion","start",["general-discussion","general-discussions"]],
  ["gaming","Gaming","interests",[]],
  ["mindless-scribbling","Mindless Scribbling","interests",[]],
  ["art-tattoos","Art & Tattoos","interests",["art-and-tattoos"]],
  ["music","Music","interests",[]],
  ["anime","Anime","interests",[]],
  ["diy-survival","DIY Survival","interests",[]],
  ["philosophy","Philosophy","interests",[]],
  ["true-crime","True Crime","interests",[]],
  ["astrology","Astrology","worlds",[]],
  ["star-wars","Star Wars","worlds",[]],
  ["sanctum-of-inferno","Sanctum of Inferno","worlds",[
    "sanctum-infernum","sanctum-inferno","the-sanctum-infernum","the-sanctum-inferno","sanctum-of-infernum"
  ]],
  ["celestial-astrology","Celestial Astrology","worlds",[]],
  ["celestial-tarot","Celestial Tarot and Runes","worlds",["celestial-tarot-and-runes"]],
  ["celestial-mythology","Celestial Mythology","worlds",[]],
  ["celestial-hermetic","Celestial Hermetic Studies","worlds",["celestial-hermetic-studies"]],
  ["jedi-temple","Jedi Temple","force",[]],
  ["order-of-the-sith","Order of the Sith","force",[]],
  ["lightsaber-forms","Lightsaber Forms","force",[]],
  ["force-studies","Force Studies","force",[]],
  ["galactic-history","Galactic History","force",[]],
  ["holocron-archives","Holocron Archives","force",[]],
  ["star-wars-news","Star Wars News","force",[]]
].map(([key,label,group,aliases],order)=>Object.freeze({key,label,group,order,aliases:Object.freeze(aliases)}));
const slugify = value => String(value??"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const accepted = new Map();
for(const topic of topics)for(const slug of [topic.key,...topic.aliases,slugify(topic.label)])accepted.set(slug,topic);
const knownSlug = /^[a-z0-9-]{1,60}$/;
const validId = value => /^[1-9][0-9]{0,14}$/.test(String(value??""));
export function getTopicDefinition(value) {
  const slug = String(value??"").trim().toLowerCase();
  return knownSlug.test(slug) ? accepted.get(slug) || null : null;
}
export function knownTopicRows(rows) {
  if(!Array.isArray(rows))return [];
  return rows.flatMap(row=>{
    if(!row||!validId(row.id)||String(row.slug).trim().toLowerCase()==="adults-only")return [];
    const definition=getTopicDefinition(row.slug)||getTopicDefinition(slugify(row.name));
    return definition?[{...definition,id:String(row.id),sourceSlug:String(row.slug??"").toLowerCase(),sourceName:String(row.name??""),description:typeof row.description==="string"?row.description:""}]:[];
  });
}
export function directoryTopics(rows,{includeForce=false}={}) {
  const selected=new Map();
  for(const row of knownTopicRows(rows)){
    if(row.group==="force"&&!includeForce)continue;
    const previous=selected.get(row.key);
    // Prefer the current canonical slug when both old/new rows exist. Stable
    // IDs are still individually openable; merging/moving posts is not UI work.
    const canonical=row.sourceSlug===row.key, previousCanonical=previous?.sourceSlug===row.key;
    if(!previous||(canonical&&!previousCanonical)||(canonical===previousCanonical&&Number(row.id)<Number(previous.id)))
      selected.set(row.key,row);
  }
  return [...selected.values()].sort((a,b)=>a.order-b.order);
}
export function parseTopicRequest(params) {
  const id=params.get("category_id");
  const slug=String(params.get("category_slug")??"").trim().toLowerCase();
  if(validId(id))return {id};
  if(getTopicDefinition(slug))return {slug};
  return null;
}
export function resolveTopic(rows,requested) {
  if(!requested)return null;
  if(requested.id)return knownTopicRows(rows).find(row=>row.id===requested.id)||null;
  const canonical=getTopicDefinition(requested.slug)?.key;
  return canonical?directoryTopics(rows,{includeForce:true}).find(row=>row.key===canonical)||null:null;
}
export function topicQuery(requested) {
  if(!requested)return "";
  if(validId(requested.id))return "?category_id="+encodeURIComponent(requested.id);
  if(getTopicDefinition(requested.slug))return "?category_slug="+encodeURIComponent(requested.slug);
  return "";
}
