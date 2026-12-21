import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {mindResearch,searchMindResearch,relevantMindResearch,relevantLordVaderResearch,sharedScienceReferences} from "./mind-of-madness.mjs";
test("unique, secure canonical reference entries",()=>{assert.equal(new Set(mindResearch.map(x=>x.id)).size,mindResearch.length);for(const x of mindResearch){assert.equal(new URL(x.url).protocol,"https:");assert.ok(x.description&&x.source&&x.type);}});
test("search, category and no matches",()=>{assert.ok(searchMindResearch("double slit","Quantum physics").some(x=>x.id==="electron-double-slit"));assert.equal(searchMindResearch("double slit","Cosmology").length,0);assert.deepEqual(searchMindResearch("nonsensezz"),[]);});
test("relevant science is bounded and excludes military references",()=>{const r=relevantMindResearch("Explain the double-slit experiment");assert.ok(r.some(x=>x.id==="electron-double-slit"));assert.ok(r.length<=8&&r.every(x=>x.category!=="Military history"));assert.deepEqual(relevantMindResearch("ordinary greeting"),[]);});

test("hyphenated searches and shared science are safe",()=>{assert.ok(searchMindResearch("double-slit").some(x=>x.id==="electron-double-slit"));assert.ok(sharedScienceReferences.length>0);assert.ok(sharedScienceReferences.every(x=>x.category!=="Military history"));});

test("Project Sydney source records are searchable and shared",()=>{
 const records=searchMindResearch("Project Sydney","Artificial Intelligence Research");
 assert.equal(records.length,6);
 assert.ok(records.some(x=>x.id==="sydney-roose-transcript"));
 assert.ok(records.some(x=>x.id==="sydney-chat-limits"));
 assert.equal(searchMindResearch("Project Sydney","Quantum physics").length,0);
 for(const row of records)assert.ok(sharedScienceReferences.some(x=>x.id===row.id));
 for(const query of ["Project Sydney","Sydney incident","Bing AI","Bing chatbot"]){const relevant=relevantMindResearch(query);assert.equal(relevant.length,6);assert.ok(relevant.every(x=>x.category==="Artificial Intelligence Research"));}
});

test("Osiris platform and AI reliability research remains private to the owner archive",()=>{
 const ids=["ai-reliabilitybench","ai-tool-invocation-reliability","ai-agent-failure-synthesis","ai-mem2actbench","ai-timlmembench","ai-toolbenchx-reliability","ai-tau-bench","ai-bfcl","ai-agentbench","ai-toolsandbox","ai-memoryagentbench","cloudflare-workers-limits","cloudflare-d1-analytics","cloudflare-d1-free-limits","cloudflare-d1-expensive-queries"];
 for(const id of ids.filter(id=>id!=="serial-sickert-camden-town-art")){
  const row=mindResearch.find(x=>x.id===id);
  assert.ok(row,id);
  assert.equal(row.category,"Lord Vader Personal Archive",id);
  assert.ok(row.url.startsWith("https://"),id);
  assert.ok(row.description.length>100,id);
  assert.ok(!sharedScienceReferences.some(x=>x.id===id),id);
  assert.ok(!relevantMindResearch("agent reliability").some(x=>x.id===id),id);
 }
 assert.equal(searchMindResearch("cloudflare d1","Lord Vader Personal Archive").length,4);
 assert.ok(searchMindResearch("agent reliability","Lord Vader Personal Archive").length>=1);
});

test("expanded local research dossiers and AI study notes remain discoverable",()=>{
 const cases=[["double slit","electron-double-slit"],["Sydney incident","sydney-roose-transcript"],["transformer","ai-transformer"],["chinchilla","ai-compute-optimal"],["instruction following","ai-instructgpt"],["retrieval augmented generation","ai-rag"],["long context","ai-context"],["benchmark data contamination","ai-contamination"],["sycophancy","ai-sycophancy"],["calibration","ai-calibration"],["prompt injection","ai-indirect-injection"]];
 for(const [q,id] of cases){
  assert.ok(relevantMindResearch(q).some(x=>x.id===id),q);
  assert.ok(sharedScienceReferences.some(x=>x.id===id),id);
 }
 for(const id of ["electron-double-slit","sydney-roose-transcript"]){
  assert.ok(mindResearch.find(x=>x.id===id).description.length>1000,id);
 }
 const newStudies=["ai-lifelong-learning","ai-foundation-continual","ai-longmemeval","ai-expel","ai-multiagentbench","ai-se-agent","ai-memora","ai-memory-survey-2026","ai-dual-process-agent","ai-skill-evol-bench","ai-multiagent-continual-rl"];
 for(const id of newStudies){
  const row=mindResearch.find(x=>x.id===id);
  assert.ok(row,id);
  assert.ok(row.url.startsWith("https://"),id);
  assert.ok(row.description.length>100,id);
  assert.ok(sharedScienceReferences.some(x=>x.id===id),id);
 }
 assert.equal(searchMindResearch("","Artificial Intelligence Research").length,26);
 const dossier=searchMindResearch("Knightfall AI Learning Research Dossier","AI Engineering Research");
 assert.equal(dossier.length,1);
 assert.equal(dossier[0].id,"knightfall-ai-learning-dossier-2026-12-05");
 assert.match(dossier[0].url,/AI-LEARNING-RESEARCH-DOSSIER-2026-12-05\.md$/);
 assert.ok(relevantMindResearch("artificial intelligence research").length<=8);
});


test("human history collections remain indexed and private to the Osiris archive",()=>{
 const expected=[
  ["human-brainwashing-review","brainwashing"],
  ["human-brainwashing-introvigne","thought reform"],
  ["human-coercive-persuasion","coercive persuasion"],
  ["human-mafia-paoli","mafia interrogation"],
  ["human-mafia-omerta","omerta"],
  ["human-genocide-convention","genocide"],
  ["human-genocide-definitions","crimes against humanity"],
  ["human-icc-rome-statute","war crimes"],
  ["human-atrocity-atlas","atrocities"],
  ["human-cults-framework","high control group"],
  ["human-mafia-framework","mafia techniques"],
  ["human-case-jonestown","jonestown"],
  ["human-case-beyond-brainwashing","cultic violence"],
  ["human-case-violence-nrms","new religious movements"],
  ["human-case-armenian","armenian genocide"],
  ["human-case-cambodia","khmer rouge"],
  ["human-case-srebrenica","srebrenica genocide"],
  ["human-case-darfur","darfur"],
  ["human-case-yazidi","yazidi genocide"],
  ["human-case-rohingya-icj","rohingya myanmar"],
  ["human-case-aum","aum shinrikyo"],
  ["human-case-branch-davidians","branch davidians waco"],
  ["human-case-nxivm","nxivm coercive control"],
  ["human-case-solar-temple","order solar temple"],
  ["human-mafia-italian-groups","cosa nostra camorra ndrangheta"],
  ["human-case-bangladesh-1971","bangladesh 1971 east pakistan"],
  ["human-case-maxitrial","maxi trial omerta"],
  ["human-case-congo-free-state","congo free state mass violence"],
  ["human-case-herero-nama","herero nama genocide"],
  ["human-case-holocaust","holocaust nazi germany"],
  ["human-case-nanjing","nanjing massacre survivor testimony"],
  ["human-case-partition","partition south asia oral history"],
  ["human-case-bangladesh","bangladesh liberation war"],
  ["human-case-rwanda","rwanda genocide ictr"],
  ["human-case-bosnia","bosnia herzegovina genocide"],
  ["human-case-ukraine","ukraine icc investigation"],
  ["human-case-guatemala","guatemala memory of silence mayan genocide"],
  ["human-case-east-timor","east timor indonesia occupation chega"],
  ["human-case-indonesia-1965","indonesia 1965 1966 killings"],
  ["human-case-cambodia-eccc","cambodia khmer rouge eccc genocide"],
  ["human-case-armenian-genocide","armenian genocide ottoman empire 1915"],
  ["human-case-argentina-dirty-war","argentina dictatorship conadep nunca mas esma"],
  ["human-interrogation-systematic-review-2024","interrogation false confession systematic review 2024"],
  ["human-mafia-reform-schneider-2018","mafia anti mafia reform corruption Sicily"],
  ["human-mafia-pentiti-1930s","mafia pentiti informants Sicily 1930s"],
  ["human-mafia-pentitismo-social-life","mafia pentiti witness protection omerta"],
  ["human-nrm-abuse-harvey-2025","new religious movements abuse charismatic authority"],
  ["human-nrm-violence-theories-2016","new religious movements cult violence Jonestown Waco"],
  ["human-survivor-testimony-visual-history","genocide survivor testimony oral history Rwanda"],
  ["human-case-chile-rettig","Chile Rettig report truth commission Pinochet dictatorship"],
  ["human-case-el-salvador-truth-commission","El Salvador civil war truth commission United Nations S25500"],
  ["human-case-south-africa-trc","South Africa apartheid truth reconciliation commission amnesty"],
  ["human-false-confession-polygraph-2026","polygraph false confession exoneration National Registry 2026"],
  ["human-mafia-maxi-trial-falcone","Sicilian mafia Maxi Trial Falcone Buscetta witness protection"],
  ["human-nrm-primary-archive-sdsu","new religious movements primary archive Rajneeshee Aum Peoples Temple"],
  ["human-nrm-heavens-gate-case-study","Heavens Gate group decision making primary sources"],
  ["human-nrm-solar-temple-review","Solar Temple group violence"],
  ["human-nrm-rajneeshpuram-context","Rajneeshpuram cultural opposition due process collective violence"],
  ["human-nre-2025-exonerations","National Registry Exonerations 2025 false confessions official misconduct"],
  ["human-false-confession-seven-processes","false confession wrongful conviction seven psychological processes Leo Davis"],
  ["human-thought-reform-dimpac-apa-fishman","brainwashing thought reform DIMPAC APA Fishman court scientific controversy"],
  ["human-nrm-peoples-temple-archive","Peoples Temple Jonestown archive primary sources survivor family documents"],
  ["human-nrm-branch-davidian-doj-record","Branch Davidians Waco DOJ report government oversight negotiation due process"],
  ["human-nrm-aum-official-record","Aum Shinrikyo Japan court records victim support survivor history"],

 ];;
 assert.equal(expected.length,64,"the private human-history register should contain 64 unique curated records");
 assert.equal(mindResearch.filter(row=>row.category==="Lord Vader Personal Archive"&&row.id.startsWith("human-")).length,64,"all owner-private records must remain in the owner archive");
 for(const [id,query] of expected){
  const row=mindResearch.find(x=>x.id===id);
  assert.ok(row,id);
  assert.equal(row.category,"Lord Vader Personal Archive",id);
  assert.ok(row.url.startsWith("https://"),id);
  assert.ok(row.description.length>100,id);
  assert.ok(!sharedScienceReferences.some(x=>x.id===id),id);
  assert.ok(searchMindResearch(query,"Lord Vader Personal Archive").some(x=>x.id===id),query);
 }
 for(const query of ["brainwashing and cult history","mafia interrogation","atrocities genocide crimes against humanity"]){
  const results=relevantMindResearch(query);
  assert.ok(results.length<=8,query);
  assert.ok(!expected.some(([id])=>results.some(row=>row.id===id)),query);
 }
});

test("thought-reform research remains owner-private and scientifically qualified",()=>{
 const row=mindResearch.find(x=>x.id==="mind-cult-frameworks-critique");
 assert.ok(row);
 assert.equal(row.category,"Lord Vader Personal Archive");
 assert.ok(row.description.includes("not a validated diagnostic checklist"));
 assert.ok(row.description.includes("civil liberties"));
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
 assert.ok(searchMindResearch("thought reform lifton coercive persuasion scientific debate","Lord Vader Personal Archive").some(x=>x.id===row.id));
});


test("Osiris research retrieval ranks private archive material without sharing it",()=>{
 const mafia=relevantLordVaderResearch("Mafia history, pentiti, witness protection and anti-mafia reform");
 assert.ok(mafia.some(x=>x.id==="human-mafia-reform-schneider-2018"));
 assert.ok(mafia.some(x=>x.id==="human-mafia-pentitismo-social-life"));
 const cults=relevantLordVaderResearch("Cult abuse and new religious movements, coercive control and survivor testimony");
 assert.ok(cults.some(x=>x.id==="human-nrm-abuse-harvey-2025"));
 const confessions=relevantLordVaderResearch("Interrogation research false confessions and information gathering");
 assert.ok(confessions.some(x=>x.id==="human-interrogation-systematic-review-2024"));
 const exonerations=relevantLordVaderResearch("National Registry 2025 exonerations false confessions official misconduct");
 assert.ok(exonerations.some(x=>x.id==="human-nre-2025-exonerations"));
 const templeArchive=relevantLordVaderResearch("Peoples Temple Jonestown primary source archive survivor family recordings");
 assert.ok(templeArchive.some(x=>x.id==="human-nrm-peoples-temple-archive"));
 const waco=relevantLordVaderResearch("Branch Davidians Waco DOJ report government oversight due process");
 assert.ok(waco.some(x=>x.id==="human-nrm-branch-davidian-doj-record"));
 const aum=relevantLordVaderResearch("Aum Shinrikyo Japan victim support court records");
 assert.ok(aum.some(x=>x.id==="human-nrm-aum-official-record"));
 const thoughtReform=relevantLordVaderResearch("Brainwashing thought reform coercive persuasion DIMPAC APA Fishman scientific debate");
 assert.ok(thoughtReform.some(x=>x.id==="human-thought-reform-dimpac-apa-fishman"));
 const sevenProcesses=relevantLordVaderResearch("False confession wrongful conviction tunnel vision seven psychological processes");
 assert.ok(sevenProcesses.some(x=>x.id==="human-false-confession-seven-processes"));
 const polygraph=relevantLordVaderResearch("False confession cases polygraph interrogation and exonerations");
 assert.ok(polygraph.some(x=>x.id==="human-false-confession-polygraph-2026"));
 const mafiaDeepDive=relevantLordVaderResearch("Sicilian Mafia Maxi Trial Falcone Buscetta pentiti witness protection");
 assert.ok(mafiaDeepDive.some(x=>x.id==="human-mafia-maxi-trial-falcone"));
 const cultArchive=relevantLordVaderResearch("New religious movements primary source archives Rajneeshees Aum Peoples Temple");
 assert.ok(cultArchive.some(x=>x.id==="human-nrm-primary-archive-sdsu"));
 assert.ok(relevantLordVaderResearch("Heaven's Gate Solar Temple Rajneeshpuram cult history").some(x=>x.id==="human-nrm-solar-temple-review"));
 const atrocities=relevantLordVaderResearch("Genocide atrocity survivor oral history testimony");
 assert.ok(atrocities.some(x=>x.id==="human-survivor-testimony-visual-history"));
 for(const results of [mafia,cults,confessions,atrocities]){
  assert.ok(results.length<=8);
  assert.ok(results.every(x=>["Lord Vader Personal Archive","Serial Killer Archive","Domestic Terrorism & Ideologically Motivated Violence","Violent Crime & Criminal Psychology"].includes(x.category)));
  assert.ok(results.every(x=>!sharedScienceReferences.some(shared=>shared.id===x.id)));
 }
 assert.deepEqual(relevantLordVaderResearch(""),[]);
});


test("serial killer dossiers are grouped in one private archive and excluded from shared learning",()=>{
 const ids=[
  "serial-whitechapel-1888","serial-holmes-1890s","serial-bundy-1970s","serial-gacy-1970s",
  "serial-dahmer-1978-1991","serial-wuornos-1989-1991","serial-shipman-1975-1998","serial-rader-1974-2005",
  "serial-boston-strangler-1962-1964","serial-jack-unterweger-1974-1994","serial-little-1970-2005","serial-gaskins-1950s-1982","serial-chikatilo-1978-1990","serial-kurten-1929-1930",
  "serial-ridgeway-1982-2001","serial-kemper-1964-1973","serial-ramirez-1984-1985","serial-sutcliffe-1975-1980",
  "serial-west-1967-1987","serial-brady-hindley-1963-1965","serial-fish-1924-1934","serial-berkowitz-1976-1977",
  "serial-deangelo-1974-1986","serial-pickton-1990-2002","serial-cullen-1980-2003","serial-cunanan-1997",
  "serial-camargo-1970s-1980s","serial-panzram-1910s-1920s","serial-stano-1969-1980","serial-milat-1989-1993",
  "serial-keyes-2001-2012","serial-new-york-zodiac-1990-1996",
  "serial-hillside-buono-1977-1978","serial-hillside-bianchi-1977-1979","serial-chase-1977-1978","serial-berdella-1984-1988","serial-sickert-cornwell-1888","serial-kuklinski-iceman-1980-1983"
 ];
 const records=searchMindResearch("","Serial Killer Archive");
 assert.equal(records.length,44);
 for(const id of ids){
  const row=mindResearch.find(x=>x.id===id);
  assert.ok(row,id);
  assert.equal(row.category,"Serial Killer Archive",id);
  assert.ok(row.description.includes("VICTIMOLOGY:"),id);
  assert.ok(row.description.includes("MO / PATTERN:"),id);
  assert.ok(row.description.includes("PSYCHOLOGICAL ASSESSMENT:"),id);
  assert.ok(row.description.includes("CAPTURE / TIME AT LARGE:"),id);
  assert.ok(row.url.startsWith("https://"),id);
  assert.ok(!sharedScienceReferences.some(x=>x.id===id),id);
  assert.ok(!relevantMindResearch("serial killer victimology modus operandi").some(x=>x.id===id),id);
 }
 const artRecord=mindResearch.find(x=>x.id==="serial-sickert-camden-town-art");
 assert.ok(artRecord);
 assert.equal(artRecord.category,"Serial Killer Archive");
 assert.ok(!sharedScienceReferences.some(x=>x.id===artRecord.id));
 const privateResults=relevantLordVaderResearch("serial killer victimology modus operandi investigation capture");
 assert.ok(privateResults.length>0);
 assert.ok(privateResults.every(x=>x.category==="Serial Killer Archive"||x.category==="Domestic Terrorism & Ideologically Motivated Violence"||x.category==="Violent Crime & Criminal Psychology"||x.category==="Lord Vader Personal Archive"));
 assert.equal(searchMindResearch("serial killer","Quantum physics").length,0);
});


test("Sickert has a dedicated Cornwell hypothesis dossier and Green River primary court records",()=>{
 const sickert=searchMindResearch("Walter Sickert Patricia Cornwell","Serial Killer Archive");
 assert.ok(sickert.some(x=>x.id==="serial-sickert-cornwell-1888"));
 const dossier=sickert.find(x=>x.id==="serial-sickert-cornwell-1888");
 assert.match(dossier.description,/Jack the Ripper's Bedroom/);
 assert.match(dossier.description,/DNA/);
 assert.match(dossier.description,/not a claim that Sickert was convicted or officially identified/);
 const art=searchMindResearch("Camden Town Murder Series No 1 No 2","Serial Killer Archive").find(x=>x.id==="serial-sickert-camden-town-art");
 assert.ok(art);
 assert.match(art.description,/Summer Afternoon/);
 assert.match(art.description,/What Shall We Do for the Rent/);
 assert.ok(art.description.includes("docs/MIND-OF-MADNESS/WALTER-SICKERT-DOSSIER.md"));
 const whitechapel=searchMindResearch("Walter Sickert Jack the Ripper","Serial Killer Archive").find(x=>x.id==="serial-whitechapel-1888");
 assert.ok(whitechapel);
 assert.match(whitechapel.description,/not a proven historical identification/);
 const green=searchMindResearch("Gary Ridgway plea statement prosecutor summary","Serial Killer Archive").find(x=>x.id==="serial-ridgeway-1982-2001");
 assert.ok(green);
 assert.match(green.description,/Statement of Defendant on Plea of Guilty/);
 assert.match(green.description,/133-page Prosecutor's Summary/);
 assert.match(green.description,/did not undergo a conventional contested murder trial/);
});

test("Arthur Shawcross and Zodiac have dedicated offender archives",()=>{
 const shawcross=searchMindResearch("Arthur Shawcross Genesee River Rochester","Serial Killer Archive").find(x=>x.id==="serial-shawcross-1972-1990");
 assert.ok(shawcross);
 assert.match(shawcross.description,/Monroe County/);
 assert.match(shawcross.description,/Wayne County/);
 assert.match(shawcross.description,/1972/);
 assert.ok(shawcross.description.includes("docs/MIND-OF-MADNESS/ARTHUR-SHAWCROSS-DOSSIER.md"));
 const zodiac=searchMindResearch("Zodiac Killer letters cipher investigation","Serial Killer Archive").find(x=>x.id==="serial-zodiac-1968-1974");
 assert.ok(zodiac);
 assert.match(zodiac.description,/Z408/);
 assert.match(zodiac.description,/Z340/);
 assert.match(zodiac.description,/Z13/);
 assert.match(zodiac.description,/Z32/);
 assert.ok(zodiac.description.includes("docs/MIND-OF-MADNESS/ZODIAC-DOSSIER.md"));
 const cipher=searchMindResearch("Zodiac Z340 complete 340 symbol grid","Serial Killer Archive").find(x=>x.id==="serial-zodiac-cipher-room");
 assert.ok(cipher);
 assert.match(cipher.description,/20-by-17/);
 assert.ok(cipher.description.includes("data/zodiac-ciphers.json"));
 for(const row of [shawcross,zodiac,cipher]){
  assert.equal(row.category,"Serial Killer Archive");
  assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
 }
});

test("domestic terrorism collection indexes McVeigh and Kaczynski as separate non-serial cases",()=>{
 const category="Domestic Terrorism & Ideologically Motivated Violence";
 const mcveigh=searchMindResearch("Timothy McVeigh Oklahoma City bombing OKBOMB","Domestic Terrorism & Ideologically Motivated Violence").find(x=>x.id==="domestic-terrorism-mcveigh-oklahoma-city-1995");
 const kaczynski=searchMindResearch("Ted Kaczynski Unabomber UNABOM guilty plea","Domestic Terrorism & Ideologically Motivated Violence").find(x=>x.id==="domestic-terrorism-kaczynski-unabomber-1978-1995");
 for(const row of [mcveigh,kaczynski]){
  assert.ok(row);
  assert.equal(row.category,category);
  assert.ok(row.description.includes("not a serial-killer record"));
  assert.ok(row.description.includes("Full dossier: docs/MIND-OF-MADNESS/"));
  assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
  assert.ok(relevantLordVaderResearch(row.title).some(x=>x.id===row.id));
 }
 assert.ok(mcveigh.description.includes("DOJ OIG"));
 assert.ok(mcveigh.description.includes("Terry Nichols and Michael Fortier"));
 assert.ok(kaczynski.description.includes("four consecutive life terms plus 30 years"));
 assert.ok(kaczynski.description.includes("OPERATIONAL DETAILS AND BOMB-MAKING CONTENT EXCLUDED"));
 assert.notEqual(mcveigh.id,kaczynski.id);
 assert.equal(searchMindResearch("Unabomber","Serial Killer Archive").length,0);
});

test("Pee Wee Gaskins has a dedicated dossier and separate adjudicated proceedings",()=>{
 const row=searchMindResearch("Pee Wee Gaskins South Carolina eight murder pleas Dennis Bellamy Rudolph Tyner","Serial Killer Archive").find(x=>x.id==="serial-gaskins-1950s-1982");
 assert.ok(row);
 assert.equal(row.category,"Serial Killer Archive");
 assert.match(row.title,/South Carolina case archive/);
 assert.match(row.description,/seven additional murder pleas detailed in the 1985 opinion/);
 assert.match(row.description,/introductory reference to eight prior guilty pleas conflicts with its detailed account/);
 assert.match(row.description,/separate conviction for the 1982 prison murder of Rudolph Tyner/);
 assert.match(row.description,/1978 appellate opinion affirmed the Bellamy conviction/);
 assert.match(row.description,/1985 opinion affirmed the Tyner conviction/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/PEE-WEE-GASKINS-DOSSIER.md"));
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
});

test("New York Zodiac copycat has a separate Seda dossier",()=>{
 const row=searchMindResearch("Heriberto Seda New York Zodiac Brooklyn Sniper","Serial Killer Archive").find(x=>x.id==="serial-new-york-zodiac-1990-1996");
 assert.ok(row);
 assert.match(row.description,/not the unidentified San Francisco Bay Area Zodiac/);
 assert.match(row.description,/People v. Seda/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/HERIBERTO-SEDA-NEW-YORK-ZODIAC-DOSSIER.md"));
 assert.equal(row.category,"Serial Killer Archive");
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
});







test("Richard Chase dossier preserves six-count conviction and separate legal-sanity finding",()=>{
 const row=searchMindResearch("Richard Trenton Chase Vampire of Sacramento FBI Vault KCRA trial footage six first degree murder convictions","Serial Killer Archive").find(x=>x.id==="serial-chase-1977-1978");
 assert.ok(row);
 assert.match(row.title,/Vampire of Sacramento/);
 assert.match(row.description,/six first-degree murders/);
 assert.match(row.description,/jury separately found Chase legally sane/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/RICHARD-CHASE-DOSSIER.md"));
});

test("Angelo Buono has a separate Hillside Strangler dossier and qualified verdict history",()=>{
 const row=searchMindResearch("Hillside Strangler Angelo Buono nine convictions one acquittal trial 1981 1983 appellate affirmance","Serial Killer Archive").find(x=>x.id==="serial-hillside-buono-1977-1978");
 assert.ok(row);
 assert.match(row.title,/Angelo Buono/);
 assert.match(row.description,/nine convictions and one acquittal/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/ANGELO-BUONO-HILLSIDE-STRANGLER-DOSSIER.md"));
});
test("Kenneth Bianchi has a separate dossier distinguishing Washington and California pleas",()=>{
 const row=searchMindResearch("Kenneth Bianchi Hillside Strangler Washington California guilty pleas appellate opinion","Serial Killer Archive").find(x=>x.id==="serial-hillside-bianchi-1977-1979");
 assert.ok(row);
 assert.match(row.title,/Kenneth Bianchi/);
 assert.match(row.description,/two Washington murders and five California murders/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/KENNETH-BIANCHI-HILLSIDE-STRANGLER-DOSSIER.md"));
});

test("Samuel Little record links the expanded dossier and separates confessions from matched cases",()=>{
 const row=searchMindResearch("Samuel Little FBI ViCAP Texas Rangers 93 confessions multi-state cold cases","Serial Killer Archive").find(x=>x.id==="serial-little-1970-2005");
 assert.ok(row);
 assert.match(row.title,/multi-state cold-case archive/);
 assert.match(row.description,/three consecutive life terms without parole/);
 assert.match(row.description,/dated agency snapshots, not conviction totals/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/SAMUEL-LITTLE-DOSSIER.md"));
});

test("David Parker Ray Toy-Box Killer record preserves conviction and homicide distinctions",()=>{
 const row=searchMindResearch("David Parker Ray Toy Box Killer New Mexico Elephant Butte FBI 1999 arrest 2001 conviction","Serial Killer Archive").find(x=>x.id==="serial-david-parker-ray-1996-2002");
 assert.ok(row);
 assert.equal(row.category,"Serial Killer Archive");
 assert.match(row.title,/Toy-Box Killer/);
 assert.match(row.description,/never convicted of murder/);
 assert.match(row.description,/no confirmed homicide victim count/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/DAVID-PARKER-RAY-TOY-BOX-KILLER-DOSSIER.md"));
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
});

test("Jerry Brudos Shoe Fetish Slayer has a dedicated dossier and conviction distinction",()=>{
 const row=searchMindResearch("Jerry Brudos Shoe Fetish Slayer Lust Killer Oregon 1969","Serial Killer Archive").find(x=>x.id==="serial-jerry-brudos-1968-1969");
 assert.ok(row);
 assert.equal(row.category,"Serial Killer Archive");
 assert.match(row.title,/Shoe Fetish Slayer/);
 assert.match(row.description,/three consecutive life sentences/);
 assert.match(row.description,/fourth murder associated with his confession, not a fourth conviction/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/JERRY-BRUDOS-SHOE-FETISH-SLAYER-DOSSIER.md"));
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
});

test("Jack Unterweger has a dedicated dossier and legally qualified case record",()=>{
 const row=searchMindResearch("Jack Unterweger Austrian Murder Poet Miami arrest Graz trial","Serial Killer Archive").find(x=>x.id==="serial-jack-unterweger-1974-1994");
 assert.ok(row);
 assert.equal(row.category,"Serial Killer Archive");
 assert.match(row.title,/Jack Unterweger/);
 assert.match(row.description,/died before appellate review/);
 assert.match(row.description,/nine but died/);
 assert.ok(row.description.includes("docs/MIND-OF-MADNESS/JACK-UNTERWEGER-DOSSIER.md"));
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
});

test("Boston Strangler and Yorkshire Ripper have dedicated, evidence-qualified dossiers",()=>{
 const boston=searchMindResearch("Boston Strangler Albert DeSalvo Mary Sullivan DNA","Serial Killer Archive").find(x=>x.id==="serial-boston-strangler-1962-1964");
 assert.ok(boston);
 assert.match(boston.description,/never tried or convicted/);
 assert.match(boston.description,/Mary Sullivan/);
 assert.ok(boston.description.includes("docs/MIND-OF-MADNESS/BOSTON-STRANGLER-DOSSIER.md"));
 const yorkshire=searchMindResearch("Peter Sutcliffe Yorkshire Ripper Byford Inquiry","Serial Killer Archive").find(x=>x.id==="serial-sutcliffe-1975-1980");
 assert.ok(yorkshire);
 assert.match(yorkshire.title,/Yorkshire Ripper/);
 assert.match(yorkshire.description,/Byford Inquiry/);
 assert.ok(yorkshire.description.includes("docs/MIND-OF-MADNESS/YORKSHIRE-RIPPER-DOSSIER.md"));
 for(const row of [boston,yorkshire]){
  assert.equal(row.category,"Serial Killer Archive");
  assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
 }
});

test("Zodiac cipher data preserves exact canonical lengths and complete Z340 grid",()=>{
 const data=JSON.parse(readFileSync(new URL("../../data/zodiac-ciphers.json",import.meta.url),"utf8"));
 assert.equal(data.ciphers.Z408.ciphertext.length,408);
 assert.equal(data.ciphers.Z408.plaintext_character_count,390);
 assert.equal(data.ciphers.Z408.plaintext.replace(/[^A-Z]/g,"").length,390);
 assert.equal(data.ciphers.Z408.unresolved_tail,"EBEORIETEMETHHPITI");
 assert.equal(data.ciphers.Z408.unresolved_tail_character_count,18);
 assert.equal(data.ciphers.Z340.plaintext.length,340);
 assert.equal(data.ciphers.Z13.status,"unsolved");
 assert.equal(data.ciphers.Z32.status,"unsolved");
 assert.equal(data.ciphers.Z340.ciphertext.length,340);
 assert.equal(data.ciphers.Z340.grid.length,20);
 assert.ok(data.ciphers.Z340.grid.every(row=>row.length===17));
 assert.equal(data.ciphers.Z340.grid.join(""),data.ciphers.Z340.ciphertext);
 assert.equal(data.ciphers.Z13.ciphertext.length,13);
 assert.equal(data.ciphers.Z32.ciphertext.length,32);
});


test("Berdella dossier is linked from the private offender index",()=>{
 const row=searchMindResearch("Robert Berdella Kansas City Butcher guilty pleas","Serial Killer Archive").find(x=>x.id==="serial-berdella-1984-1988");
 assert.ok(row);
 assert.ok(row.description.includes("ROBERT-BERDELLA-KANSAS-CITY-BUTCHER-DOSSIER.md"));
 assert.match(row.description,/six murder pleas/i);
 assert.match(row.description,/original Jackson County judgments/i);
 assert.equal(row.category,"Serial Killer Archive");
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
});

test("Kuklinski dossier separates adjudicated murders from his disputed claims",()=>{
 const row=searchMindResearch("Richard Kuklinski Iceman Peter Calabro Operation Iceman","Serial Killer Archive").find(x=>x.id==="serial-kuklinski-iceman-1980-1983");
 assert.ok(row);
 assert.equal(row.category,"Serial Killer Archive");
 assert.ok(row.description.includes("four first-degree murder convictions"));
 assert.ok(row.description.includes("Peter Calabro"));
 assert.ok(row.description.includes("unprosecuted Hoffman confession"));
 assert.ok(row.description.includes("100–200"));
 assert.ok(row.description.includes("uncorroborated or disputed"));
 assert.ok(row.description.includes("Full dossier: docs/MIND-OF-MADNESS/RICHARD-KUKLINSKI-ICEMAN-DOSSIER.md"));
 assert.ok(!sharedScienceReferences.some(x=>x.id===row.id));
 assert.ok(relevantLordVaderResearch("Richard Kuklinski Iceman claims").some(x=>x.id===row.id));
 assert.equal(searchMindResearch("Richard Kuklinski","Domestic Terrorism & Ideologically Motivated Violence").length,0);
});


test("violent crime and criminal psychology archive adds Rule, Carlo, Vronsky and LPOTL research without changing serial-killer classification",()=>{
 const category="Violent Crime & Criminal Psychology";
 const expected=[
  ["violent-woodfield-i5-1980-1981","Randall Woodfield I-5 Killer Ann Rule"],
  ["violent-carignan-want-ad-1970s","Harvey Carignan Want Ad Killer Ann Rule"],
  ["violent-kohlhepp-amazon-review-2003-2016","Todd Kohlhepp Amazon Review Killer"],
  ["violent-pitera-tommy-butcher-mafia","Tommy Pitera Philip Carlo Bonanno"],
  ["violent-casso-gaspipe-lucchese-mafia","Anthony Casso Gaspipe Philip Carlo Lucchese"],
  ["reference-vronsky-method-madness","Peter Vronsky Serial Killers Method and Madness"],
  ["reference-lpotl-case-index","Last Podcast on the Left LPOTL serial killer podcast"]
 ];
 assert.equal(searchMindResearch("",category).length,expected.length);
 for(const [id,q] of expected){
  const row=mindResearch.find(x=>x.id===id);
  assert.ok(row,id);
  assert.equal(row.category,category,id);
  assert.ok(row.description.length>100,id);
  assert.ok(searchMindResearch(q,category).some(x=>x.id===id),q);
  assert.ok(!sharedScienceReferences.some(x=>x.id===id),id);
  assert.ok(!relevantMindResearch(q).some(x=>x.id===id),id);
 }
 assert.equal(searchMindResearch("","Serial Killer Archive").length,44,"new collection must not inflate the legacy serial-killer count");
 const woodfield=searchMindResearch("Randall Woodfield I-5 Killer Ann Rule","Violent Crime & Criminal Psychology").find(x=>x.id==="violent-woodfield-i5-1980-1981");
 assert.match(woodfield.description,/DNA associations/);
 const kohlhepp=searchMindResearch("Todd Kohlhepp Amazon Review Killer","Violent Crime & Criminal Psychology").find(x=>x.id==="violent-kohlhepp-amazon-review-2003-2016");
 assert.match(kohlhepp.description,/seven consecutive life terms/);
 const casso=searchMindResearch("Anthony Casso Gaspipe Lucchese","Violent Crime & Criminal Psychology").find(x=>x.id==="violent-casso-gaspipe-lucchese-mafia");
 assert.match(casso.description,/70 federal offenses/);
 const pitera=searchMindResearch("Tommy Pitera Bonanno","Violent Crime & Criminal Psychology").find(x=>x.id==="violent-pitera-tommy-butcher-mafia");
 assert.match(pitera.description,/verdict sheet and judgment/);
 const privateResults=relevantLordVaderResearch("serial murder criminal psychology mafia organized crime violence");
 assert.ok(privateResults.some(x=>x.id==="violent-woodfield-i5-1980-1981"));
 assert.ok(privateResults.some(x=>x.id==="violent-pitera-tommy-butcher-mafia"));
 assert.ok(privateResults.every(x=>x.category==="Serial Killer Archive"||x.category==="Domestic Terrorism & Ideologically Motivated Violence"||x.category==="Violent Crime & Criminal Psychology"||x.category==="Lord Vader Personal Archive"));
});
