// Preserve prior schedule for signed replay; switch on a fixed slot boundary.
export const DISCIPLINE_START_SLOT=5986760;
const groups=[
 ["Software engineering",["compiler construction","database indexing","web accessibility","distributed systems","software testing","API design","mobile development","software architecture","version control","dependency management","performance profiling","functional programming","type systems","data structures","operating systems","software documentation","network programming","user interface engineering","programming language semantics","software reproducibility"]],
 ["AI and neural development",["machine learning","neural network architecture","model evaluation","information retrieval","semantic search","tokenization","optimization algorithms","continual learning","model calibration","reinforcement learning theory","natural language processing","knowledge representation","computer vision","speech recognition","dataset curation"]],
 ["Infrastructure and Cloudflare",["cloud computing","content delivery networks","database reliability","distributed storage","web caching","observability","cloud cost management","disaster recovery","identity and access management","deployment automation"]],
 ["Mathematics and physics",["linear algebra","number theory","probability theory","statistics","classical mechanics","thermodynamics","optics","electromagnetism","astronomy","numerical analysis"]],
 ["History and military archives",["ancient history","medieval history","modern history","military history","archival science","military heritage","military administration history","military medical history","military music history","military logistics history"]],
 ["Science and engineering",["chemistry","biology","geology","ecology","meteorology","civil engineering","electrical engineering","materials science","renewable energy","environmental science"]],
 ["Philosophy and psychology",["ethics","epistemology","existentialism","cognitive psychology","history of philosophy"]],
 ["Languages and linguistics",["historical linguistics","phonetics","syntax","lexicography","translation studies"]],
 ["Creative arts and multimedia",["music theory","art history","animation","graphic design","digital audio"]],
 ["General research and digital libraries",["library science","bibliography","digital preservation","research methodology","education","economics","accounting","project management","public health history","information science"]]
];
export const DISCIPLINES=Object.freeze(groups.map(([name,topics])=>Object.freeze({name,count:topics.length})));
export const MISSIONS=Object.freeze(groups.flatMap(([discipline,topics],i)=>topics.map(topic=>Object.freeze({discipline,topic,technical:i<3}))));
export function disciplinaryMission(index,cycle,sources,specialist=null){
 const topics=Array.isArray(specialist?.topics)?specialist.topics.filter(x=>typeof x==="string"&&x.trim()):[];
 const m=topics.length?{discipline:specialist.divisionName||specialist.division,topic:topics[((cycle%topics.length)+topics.length)%topics.length],technical:["engineering","intelligence"].includes(specialist.division)}:MISSIONS[index];
 if(!m)throw Error("Unknown research specialist");
 // New schedules follow the specialist's declared expertise; legacy slots retain their indexed mission.
 const source=m.technical?sources[(cycle+index)%sources.length]:"wikidata";
 return {discipline:m.discipline,query:m.topic,source,allowToolFallback:m.technical};
}
