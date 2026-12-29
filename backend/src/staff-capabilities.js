// Internal account roles and immutable IDs stay stable for authentication.
// Lord Vader is the sole GOD rank. Inquisitor is the accepted delegated admin rank.
// The verified partner projection is named is_inquisitor; Grand Inquisitor is a separately owner-granted tier within that accepted partnership.
// Inquisitor requires BOTH the accepted partner record and active administrator status;
// an accepted partnership left on a demoted member account grants no delegated access.
export function staffCapabilities(user) {
  // A stale role on a suspended/deleted account must not keep authority when
  // capabilities are evaluated outside the normal session lookup path.
  const active=user?.status==='active';
  const role=String(user?.role||"member").trim().toLowerCase();
  const title=String(user?.public_title||"").trim().toLowerCase();
  const god=active&&role==="god"&&Number(user?.is_lord_vader)===1,admin=active&&(god||role==="admin");
  const inquisitor=active&&role==="admin"&&Number(user?.is_inquisitor)===1;
  const grandInquisitor=inquisitor&&Number(user?.is_grand_inquisitor)===1;
  const moderator=active&&role==="moderator";
  const digitalCreator=active&&role==="member" && title==="digital creator";
  const canModerate=admin||moderator;
  // Moderators have the moderation track only. Creator Foundry and advanced
  // bot building are granted to administrators, God, and verified creators.
  const canCreate=admin||digitalCreator;
  const level=god?4:grandInquisitor?3.5:inquisitor?3:admin?2:moderator||digitalCreator?1:0;
  const track=god?"lord_vader":grandInquisitor?"grand_inquisitor":inquisitor?"inquisitor":admin?"admin":moderator?"moderation":digitalCreator?"creation":"member";
  const rank_name=god?"Lord Vader":grandInquisitor?"Grand Inquisitor":inquisitor?"Inquisitor":admin?"Administrator":moderator?"Moderator":digitalCreator?"Digital Creator":"Member";
  return {
    level, track, rank_name, rank_code:track, staff:level>0,
    is_grand_inquisitor:grandInquisitor,
    can_moderate:canModerate, can_create:canCreate, can_admin:admin,
    // Inquisitors are accepted partners with delegated development-lead authority; Grand Inquisitor is the owner-designated senior tier.
    // This is explicit metadata, not a second account role or owner escalation.
    can_development_lead:inquisitor, can_manage_handoff:god||inquisitor,
    // Dedicated QA fixture administration. Never inherited by ordinary admins.
    can_manage_qa_accounts:god||inquisitor,
    can_eye_of_chaos:admin, can_eye_of_horus:god,
    can_delegate_approval:god||inquisitor,
    can_theme_forge:god||inquisitor, can_publish_theme:god||inquisitor,
    can_private_vault:god,
    can_read_handoff:god||inquisitor,
    can_handoff:god||inquisitor||Boolean(active&&user&&Number(user.handoff_invited)===1),
    // Private external correspondence is never inherited by admin or Inquisitor.
    can_owner_mailbox:god,
    unlimited_bots:level>0,advanced_bot_builder:canCreate
  };
}
// A successful password/OAuth sign-in is the privileged identity check. Bind the session marker to the exact current rank so promotions and demotions cannot reuse an old track.\nexport function privilegedSessionMetadata(user){\n const access=user?.staff_access||staffCapabilities(user);\n const track=String(access?.track||\"\");\n return Number(access?.level)>2&&track?{privileged_login_verified:true,privileged_login_track:track}:{};\n}\nexport function canAccessCreatorFoundry(user){return staffCapabilities(user).can_create}
export function canAccessModeration(user){return staffCapabilities(user).can_moderate}
export function canAccessEyeOfChaos(user){return staffCapabilities(user).can_eye_of_chaos}
export function canAccessEyeOfHorus(user){return staffCapabilities(user).can_eye_of_horus}

// Check this server-side before any future private mailbox route or attachment proxy.
// Client-side visibility and Miss Chaos prompt instructions are not authorization.
export function canAccessOwnerMailbox(user){
 // A display title or administrator promotion must never grant access to
 // external correspondence. The owner must be the active GOD identity.
 return Boolean(user && user.status==='active' && user.role==='god' && staffCapabilities(user).can_owner_mailbox);
}

/** Preserve the established staff starting balance without trusting usernames or raw GOD labels. */
export function initialCindersBalance(user){
 const access=staffCapabilities(user);
 return user&&(access.level>=2||access.track==="moderation")?1000000:2000;
}
