import {staffCapabilities} from "./src/staff-capabilities.js";
import {intakeRepository} from "./chaos-repo-intake.mjs";
import {executeChaosCapability} from "./chaos-capabilities.mjs";
import {publicChaosHandlers} from "./chaos-public-tools.mjs";
import {chaosCalculate,chaosWordCount,chaosConvert} from "./chaos-utilities.mjs";
import {checkChaosContrast,scaleChaosPattern} from "./chaos-design-tools.mjs";
import {buildChaosPalette,lookupChaosDictionary} from "./chaos-extra-tools.mjs";
import {inspectChaosCode} from "./chaos-code-inspect.mjs";
import {formatChaosCode,buildChaosFlow} from "./chaos-code-format.mjs";
import {compareChaosCode,validateChaosJSON} from "./chaos-dev-utilities.mjs";
import {readKnightfallFile} from "./chaos-repo-reader.mjs";
import {listKnightfallFiles} from "./chaos-repo-index.mjs";
import {getKnightfallGithubHealth} from "./chaos-github-health.mjs";
import {wikipediaLookup,currentClock,findOpenAlexWorks} from "./chaos-research.mjs";
import {findChaosGithubRepos} from "./chaos-github-repos.mjs";
import {searchChaosResources} from "./chaos-resources.mjs";
import {findOpenBooks,findCrossrefPapers} from "./chaos-reference-sources.mjs";

/**
 * Worker-side bridge for explicit tool calls. The Worker must supply a
 * VERIFIED principal from its own session and add private handlers itself.
 * Never trust a role, approval, or principal supplied by the model or browser.
 */
export async function dispatchChaosTool({name,input,principal,handlers={},approved=false,usedCalls=0}) {
  if(principal?.companionMode==="admin"&&["user.handoff","user.bot_fleet"].includes(name))throw new Error("This capability is not available in Administrator Miss Chaos.");
  const trustedHandlers = {...publicChaosHandlers,"utility.calculate":async ({input})=>chaosCalculate(input),"utility.word_count":async ({input})=>chaosWordCount(input),"utility.convert":async ({input})=>chaosConvert(input),"utility.now":async ({input})=>currentClock(input),"design.color_contrast":async ({input})=>checkChaosContrast(input),"design.palette_build":async ({input})=>buildChaosPalette(input),"research.dictionary":async ({input})=>lookupChaosDictionary(input),"research.wikipedia":async ({input})=>wikipediaLookup(input),"research.github_repos":async ({input})=>findChaosGithubRepos(input),"research.books":async ({input})=>findOpenBooks(input),"research.papers":async ({input})=>findCrossrefPapers(input),"research.openalex":async ({input})=>findOpenAlexWorks(input),"resource.met":async ({input})=>searchChaosResources({source:"met",query:input.query}),"resource.polyhaven":async ({input})=>searchChaosResources({source:"polyhaven",query:input.query,type:input.type}),"resource.wikidata":async ({input})=>searchChaosResources({source:"wikidata",query:input.query}),"forge.scale_pattern":async ({input})=>scaleChaosPattern(input),"dev.code_inspect":async ({input})=>inspectChaosCode(input),"dev.code_format":async ({input})=>formatChaosCode(input),"dev.diagram_flow":async ({input})=>buildChaosFlow(input),"dev.code_diff":async ({input})=>compareChaosCode(input),"dev.json_shape":async ({input})=>validateChaosJSON(input),"staff.repo_file":async ({input})=>readKnightfallFile(input),"staff.source_files":async ({input})=>listKnightfallFiles(input),"staff.github_health":async ()=>getKnightfallGithubHealth(),"god.repo_intake":async ({input})=>intakeRepository(input),...handlers};
  return executeChaosCapability({name,input,principal,handlers:trustedHandlers,approved,usedCalls});
}
export function describeChaosTools(principal) {
  const publicTools = ["site.help","site.games","site.search","utility.calculate","utility.word_count","utility.convert","utility.now","forge.pattern_draft","forge.material_estimate","design.color_contrast","design.palette_build","research.dictionary","research.wikipedia","research.github_repos","research.books","research.papers","research.openalex","resource.met","resource.polyhaven","resource.wikidata","forge.scale_pattern","dev.code_inspect","dev.code_format","dev.diagram_flow","dev.code_diff","dev.json_shape"];
  if (principal?.id) publicTools.push("user.member_discovery","user.memories","user.notes","user.journal","user.notifications","user.profile","user.inbox","radar.moon","radar.shadow");
  if (principal?.id && principal.companionMode!=="admin") publicTools.push("user.handoff","user.bot_fleet");
  if (principal?.id && staffCapabilities(principal).can_admin) publicTools.push("staff.repo_file","staff.github_health","staff.source_files");
  if (principal?.id && staffCapabilities(principal).can_eye_of_horus) publicTools.push("god.diagnostics","god.audit_summary","god.github_health","god.repo_intake","god.propose_change");
  return publicTools;
}
