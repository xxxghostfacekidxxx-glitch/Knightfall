# Hollow Harvest profile pet — staged, not live

Approved lineage: Pumpkin Bandit → Gourdmaw → Hollowmaw Goblin → Goblin King of the Hollow Harvest. The creature devours its stolen pumpkin prizes to grow; keep humanoid goblin anatomy and the original bandit mask from stage II onward.

The pure server module and tests are in backend/src/mascot-hollow-harvest.js and backend/src/mascot-hollow-harvest.test.mjs. Proposed essence thresholds: 0, 25, 100, 300; food values are server constants. Local unit tests passed. No registration, persistent consumption, or deployment has occurred.

Artwork import package knightfall-hollow-harvest-import.zip contains four transparent PNG masters, 16 WebP variants (128/256/512/1024), SHA-256 manifest and idempotent non-overwriting importer. The binary assets remain in the conversation's package, not Git. Later-stage 1024 images are upscaled from lineup crops. Import into public/assets/devil-tools/neon-nuisances/hollow-harvest/ and preserve the PNG masters through the Creations Vault. Verify hashes and refresh the vault inventory.

Activation checklist: update market SQL guard and cap, register distinct species without changing pippa, add atomic owner-scoped D1 essence and replay-safe food consumption, serialize stage-specific art and growth, extend narrow asset allowlists for these WebPs in profile/sanctuary/room/trials, respect reduced motion, test adoption and care, deploy and verify. Heists produce fictional loot, not real members' possessions. No WebGL engine is required for static art. Pricing and unlock level remain undecided.

Status: implementation in progress; do not mark Ready for Verification until assets and end-to-end integration are live.
