# QT2D runtime and authoring


## December 1 — QT Character Lab and V10 follow-up
Added QT Character Lab to the existing Creator Production Lab tabs; lazy-loads selected existing art only, previews 40 manifest characters (34 adoption-catalog species plus six preview identities), per-form gear placement drafts, declared-pose atlas PNG/JSON export using bounded Canvas2D. No upload or automatic publishing. Seven QT2D harness cases passed (including reviewed-anchor validation). Actual calibrated placements are not yet approved, and no new original artwork was generated. Live browser/device QA and full deployment readback pending. Existing general Atlas Packer remains intact.

Runtime: mascot-renderer.js + mascot-qt2d.js. compileClip/sample precompute animation boundaries; actor consumes the existing game clock and draws cached first-party images; surface maintains logical game coordinates with capped backing density; layout/drawLayers order sprite layers; atlasLayout bounds packed output. Creator Foundry > Production Lab > QT Character Lab exports drafts. Approved placement registry accepts explicit species, stage, local gear asset, normalized rectangle, with legacy fallback. No 3D engine, new paid service, D1 calls or entitlement modifications. No claim of physical-device performance measurement. Current assets remain until independently reviewed. Task #159 stays in progress.


## December 1 — actual atlas pilot and form inventory
Hexgourd (pippa) now has a 520x520 transparent vector atlas of its four existing poses, with namespaced SVG IDs, matching frame JSON and a game actor path that selects source rectangles from one image, with idle fallback after atlas error. The workbench distinguishes 34 catalog species from six art-only previews, includes legacy stage mappings and flags shared base art; all four Hollow Harvest forms retained. Eight QT2D harness cases passed, plus eleven prior renderer cases. This repacks existing art, not a new QT illustration. Production/browser atlas rendering, individual accessory calibration and remaining new poses are not verified.
