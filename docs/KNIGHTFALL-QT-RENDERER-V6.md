# QT Renderer V6


## December 1 — QT Renderer V6 (2D animation and atlas foundation)
- Tasks #159 and #85: V5 shared sprite core extended with validated time-based animation clips, source-bounded atlas frame drawing, normalized accessory placement geometry, a manifest-derived pose registry (27 animated entries), and race-safe care reactions. Existing rooms and Sanctuary use explicit pose resolution; static premium art uses brief CSS reaction motion with reduced-motion support. No polling, API requests, WebGL or 3D runtime. Original assets/ownership preserved.
- Eleven isolated renderer checks passed in the JavaScript harness. V5 full Sanctuary CI failed three stale version assertions; these are corrected to V6/current cache references. Full V6 CI, production readback, actual character-specific anchor calibration, new illustrated poses/atlases and device testing remain outstanding. Separate future 3D engine is outside the pet project. Do not mark #159 or #85 complete.

## Authoring contract
Animation clip: frames each carry ms (16..60000), loop boolean; frameAt(clip,elapsed,reducedMotion) returns bounded frame index. Atlas frame: {x,y,w,h} pixel rectangle within source; drawAtlasFrame preserves proportions. Anchor: {x,y,w,h} normalized in fitted character bounds; anchorRect computes display rectangle. These are reusable primitives, not evidence of new atlas art or calibrated item fits. Manifest-declared variants only; missing pose uses the exact original stage. Future 3D engine is separate. No additional D1 consumption.
