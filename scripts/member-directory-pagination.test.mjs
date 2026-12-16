import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const html=read("public/members.html");
const backend=read("backend/src/index.js");
const invitationsMigration=read("backend/migrations/0152_social_group_invitations.sql");
const js=read("public/members.js");
const profileJs=read("public/profile.js");
const css=read("public/members.css");

test("member directory requests one bounded page instead of crawling the full directory",()=>{
 assert.match(js,/const PAGE_SIZE = 50/);
 assert.match(js,/"&limit=" \+ PAGE_SIZE \+ "&offset=" \+ offset/);
 assert.doesNotMatch(js,/while\s*\(offset\s*<\s*10000\)/);
 assert.match(html,/id="load-more-members"/);
});

test("member directory pagination appends pages and preserves search filters",()=>{
 assert.match(js,/users = append \? users\.concat\(batch\) : batch/);
 assert.match(js,/loadMoreButton\.addEventListener\("click", loadMore\)/);
 assert.match(js,/load\(\{ append: true \}\)/);
 assert.match(js,/search\.addEventListener\("input"/);
 assert.match(js,/presenceFilter\.addEventListener\("change", render\)/);
 assert.match(js,/sortFilter\.addEventListener\("change", render\)/);
});

test("member directory cancels stale requests and announces pagination state",()=>{
 assert.match(js,/activeController\?\.abort\(\)/);
 assert.match(js,/currentRequest !== requestNumber/);
 assert.match(js,/paginationStatus\.textContent/);
 assert.match(js,/loadMoreButton\.disabled = true/);
 assert.match(css,/\.directory-pagination/);
 assert.doesNotThrow(()=>new vm.Script(js,{filename:"members.js"}));
});


test("member discovery returns viewer-scoped connection state without exposing it to guests",()=>{
 assert.match(backend,/const relationshipFields=user\s*\?/);
 assert.match(backend,/AS friend_status/);
 assert.match(backend,/AS friend_request_id/);
 assert.match(backend,/AS friend_request_direction/);
 assert.match(backend,/AS is_following/);
 assert.match(backend,/AS is_blocked_by/);
 assert.match(backend,/AS shared_group_count/);
 assert.match(backend,/shared_groups:sharedGroups\.results\|\|\[\]/);
 assert.match(backend,/mine\.status='active'.*theirs\.status='active'.*g\.status='active'/);
 assert.match(backend,/gm1\.status='active'.*gm2\.status='active'.*sg\.status='active'/);
 assert.match(backend,/viewer_authenticated:!!user/);
 assert.match(backend,/viewer_id:user\?\.id\|\|null/);
});

test("directory cards support safe friend request, accept, cancel, and block states",()=>{
 assert.match(js,/function connectionControl\(user\)/);
 assert.match(js,/data-friend-user/);
 assert.match(js,/user\.is_blocked_by/);
 assert.match(js,/friendRequest\("\/api\/friends\/request"/);
 assert.match(js,/method:"PATCH",body:JSON\.stringify\(\{action:"accept"\}\)/);
 assert.match(js,/method:"DELETE"/);
 assert.match(js,/Number\(user\.id\) === Number\(viewerId\)/);
 assert.match(css,/\.member-connect/);
 assert.doesNotThrow(()=>new vm.Script(js,{filename:"members.js"}));
});


test("directory cards support follow and unfollow with viewer-scoped block protection",()=>{
 assert.ok(js.includes("function followControl(user)"));
 assert.ok(js.includes("data-follow-user"));
 assert.ok(js.includes('method: member.is_following ? "DELETE" : "POST"'));
 assert.ok(js.includes("member.followers = Math.max"));
 assert.ok(js.includes("member.is_blocked_by"));
 assert.ok(js.includes("shared_group_count"));
 assert.ok(js.includes("sharedGroupsLabel"));
 assert.ok(js.includes("in common"));
 assert.ok(css.includes(".member-shared-groups"));
 assert.ok(css.includes(".member-follow"));
 assert.match(backend,/AS is_following/);
 assert.doesNotThrow(()=>new vm.Script(js,{filename:"members.js"}));
});

 
test("member directory relationship filters are server-side, authenticated, and reset pagination",()=>{
 assert.match(html,/id="relationship-filter"/);
 assert.match(html,/value="friends"/);
 assert.match(html,/value="following"/);
 assert.match(html,/value="not_connected"/);
 assert.match(js,/relationshipFilter\.addEventListener\("change", \(\) => load\(\)\)/);
 assert.match(js,/relationshipFilter\.closest\("\.relationship-filter"\)\.hidden = !canConnect/);
 assert.match(js,/relationship=" \+ relationship/);
 assert.match(backend,/relationship!==\"all\"&&!user/);
 assert.match(backend,/frf\.status='accepted'/);
 assert.match(backend,/ff\.follower_id=\?/);
 assert.match(backend,/relationship\},200,origin/);
});


test("profile shared groups are visible only to authorized non-blocked viewers",()=>{
 assert.match(backend,/profileViewer&&profileViewer\.id!==user\.id&&!isBlocked&&!isBlockedBy\?await env\.DB\.prepare\("SELECT g\.id,g\.name,g\.slug FROM social_groups/);
 assert.match(backend,/shared_groups:sharedGroups\.results\|\|\[\]/);
 assert.match(backend,/mine\.status='active'.*theirs\.status='active'.*g\.status='active'/);
 assert.match(profileJs,/Array\.isArray\(d\.shared_groups\)/);
 assert.match(profileJs,/textContent=group\.name/);
 assert.match(profileJs,/Groups you share/);
 assert.doesNotThrow(()=>new vm.Script(profileJs,{filename:"profile.js"}));
});


test("group discovery supports server-side scopes, sorting, and safe join states",()=>{
 const social=read("public/social-hub.js");
 const page=read("public/social.html");
 const style=read("public/social-hub.css");
 assert.match(backend,/sort=String\(url\.searchParams\.get\("sort"\)\|\|"popular"\)/);
 assert.match(backend,/sort==="recent"\?/);
 assert.match(backend,/sort==="name"\?/);
 assert.match(backend,/scope==="mine"\?/);
 assert.match(backend,/return json\(\{groups:rows\.results\|\|\[\],sort,scope,viewer_authenticated:!!viewer\}/);
 assert.match(backend,/scope==="mine"\?\(viewer\?/);
 assert.match(backend,/AND 1=0/);
 assert.match(backend,/visibility='public' OR EXISTS/);
 assert.match(page,/id="group-scope"/);
 assert.match(page,/id="group-sort"/);
 assert.match(social,/data-group-join/);
 assert.match(social,/membership_status==="pending"/);
 assert.match(social,/groupRequestController\.abort\(\)/);
 assert.match(social,/URLSearchParams/);
 assert.match(social,/replaceChildren\(\.\.\.groups\.map/);
 assert.match(social,/\/api\/social\/groups\/"\+encodeURIComponent\(button\.dataset\.groupJoin\)\+"\/join/);
 assert.match(style,/\.group-discovery-controls/);
 assert.match(style,/\.group-membership-state/);
 assert.doesNotThrow(()=>new vm.Script(social,{filename:"social-hub.js"}));
});


test("group detail APIs enforce membership privacy and expose group-only activity",()=>{
 const social=read("public/social-hub.js");
 const groupPage=read("public/group.html");
 const groupJs=read("public/group.js");
 assert.match(backend,/groupDetailBase&&groupDetailParts\.length===5&&request\.method==="GET"/);
 assert.match(backend,/group\.visibility!=="public"\)\&\&group\.membership_status!=="active"/);
 assert.match(backend,/groupDetailParts\[5\]==="members"/);
 assert.match(backend,/Join this group to view its member roster/);
 assert.match(backend,/groupDetailParts\[5\]==="activity"/);
 assert.match(backend,/a\.activity_type='group_post' AND a\.visibility='group'/);
 assert.match(backend,/social-group-post",20,300,viewer\.id/);
 assert.match(backend,/groupDetailParts\[5\]==="membership"/);
 assert.match(backend,/group owner cannot leave until ownership is transferred/);
 assert.match(backend,/DELETE FROM social_group_members WHERE group_id=\? AND user_id=\? AND role<>'owner'/);
 assert.match(groupJs,/\/membership/);
 assert.match(groupJs,/group\.viewer_role==="owner"/);
 assert.match(backend,/VALUES \(\?,'group_post',\?,'group',\?,\?,\?\)/);
 assert.match(groupPage,/id="group-activity"/);
 assert.match(groupPage,/id="group-roster"/);
 assert.match(groupJs,/\/api\/social\/groups\/"\+encodeURIComponent\(id\)\+"\/activity/);
 assert.match(groupJs,/\/api\/social\/groups\/"\+encodeURIComponent\(id\)\+"\/members/);
 assert.match(groupJs,/group\.membership_status/);
 assert.doesNotThrow(()=>new vm.Script(groupJs,{filename:"group.js"}));
 assert.match(social,/groupLink\.href="\/group\.html\?id="/);
});

test("members can report a group through the existing safety-report queue",()=>{
 const groupPage=read("public/group.html");
 const groupJs=read("public/group.js");
  assert.ok(backend.includes('url.pathname==="/api/social/report"&&request.method==="POST"'));
 assert.match(backend,/\["profile","activity","group","creator_post","dating_profile","message"\]/);
 assert.match(backend,/INSERT INTO safety_reports/);
 assert.match(groupPage,/id="group-report"/);
 assert.match(groupPage,/id="group-report-status"/);
 assert.match(groupJs,/async function reportGroup\(\)/);
 assert.match(groupJs,/object_type:"group",object_id:id,reason:reason\.trim\(\)/);
 assert.match(groupJs,/viewer_authenticated/);
 assert.match(groupJs,/group-report-status/);
 assert.doesNotThrow(()=>new vm.Script(groupJs,{filename:"group.js"}));
});

test("group moderation protects role hierarchy and audits owner or moderator actions",()=>{
 const groupPage=read("public/group.html");
 const groupJs=read("public/group.js");
 assert.match(backend,/groupDetailParts\[5\]==="requests"/);
 assert.match(backend,/gm\.role IN \('owner','moderator'\)/);
 assert.match(backend,/groupDetailParts\.length===7&&groupDetailParts\[5\]==="members"/);
 assert.match(backend,/social-group-moderate",30,300,viewer\.id/);
 assert.match(backend,/target\.role==="owner"/);
 assert.match(backend,/moderator\.role!=="owner"&&target\.role!=="member"/);
 assert.match(backend,/status='pending'/);
 assert.match(backend,/social\.group\.member\."/);
 assert.match(backend,/group_join_approved/);
 assert.match(backend,/group_join_declined/);
 assert.match(backend,/group_member_removed/);
 assert.match(backend,/createNotification\(env,\{userId:targetId/);
 assert.match(groupPage,/id="group-moderation"/);
 assert.match(groupJs,/async function loadRequests\(\)/);
 assert.match(groupJs,/moderate\(person\.id,action,button\)/);
 assert.match(groupJs,/moderate\(member\.id,"remove",remove\)/);
 assert.match(groupJs,/group\.viewer_role==="moderator"/);
 assert.doesNotThrow(()=>new vm.Script(groupJs,{filename:"group.js"}));
 assert.match(backend,/request\.method==="PATCH"/);
 assert.match(backend,/action==="promote"\|\|action==="demote"/);
 assert.match(backend,/Only the group owner can change moderator roles/);
 assert.match(backend,/group_moderator_promoted/);
 assert.match(backend,/group_moderator_demoted/);
 assert.match(groupJs,/moderate\(member\.id,"promote",promote\)/);
 assert.match(groupJs,/moderate\(member\.id,"demote",demote\)/);
 assert.match(backend,/social-group-settings",10,300,viewer\.id/);
 assert.match(backend,/Only the active group owner can change group settings/);
 assert.match(groupPage,/id="group-settings-form"/);
 assert.match(groupJs,/group-settings-toggle/);
 assert.match(groupJs,/method:"PATCH",body:JSON\.stringify\(\{name:/);
});


test("group invitations are role-gated, private, block-aware, and require explicit recipient acceptance",()=>{ const groupPage=read("public/group.html"); const groupJs=read("public/group.js"); const socialPage=read("public/social.html"); const socialJs=read("public/social-hub.js"); assert.match(invitationsMigration,/CREATE TABLE IF NOT EXISTS social_group_invitations/); assert.match(backend,/social-group-invitation-send/); assert.match(backend,/social-group-invitation-response/); assert.match(backend,/Only active group owners and moderators can invite members/); assert.match(backend,/pending_invitation_id/); assert.match(backend,/SELECT 1 AS blocked FROM user_blocks WHERE \(blocker_id=\? AND blocked_id=\?\) OR \(blocker_id=\? AND blocked_id=\?\) LIMIT 1/); assert.match(backend,/!\["accept","decline"\]\.includes\(action\)/); assert.match(backend,/group_invitation_accepted/); assert.match(groupPage,/id="group-invite"/); assert.match(groupJs,/async function sendGroupInvite\(\)/); assert.match(groupJs,/async function respondToInvite\(action,button\)/); assert.match(groupJs,/Accept invitation/); assert.match(groupJs,/action==="accept"\?"Accept invitation":"Decline"/); assert.match(socialPage,/id="group-invitation-panel"/); assert.match(socialJs,/async function loadGroupInvitations\(\)/); assert.match(socialJs,/\/api\/social\/group-invitations/); assert.match(socialJs,/Accept/); assert.doesNotThrow(()=>new vm.Script(groupJs,{filename:"group.js"})); assert.doesNotThrow(()=>new vm.Script(socialJs,{filename:"social-hub.js"})); });
