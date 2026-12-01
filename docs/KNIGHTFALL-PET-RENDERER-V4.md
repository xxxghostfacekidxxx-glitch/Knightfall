# Knightfall cinematic companion renderer v4

## Runtime contract
- Legacy first-party SVG artwork remains valid. Premium transparent WebP is allowed only under `public/assets/devil-tools/neon-nuisances/hollow-harvest/` or `premium/<species>/` within the same directory.
- Each form supplies four square exports of identical composition: `<form>-128.webp`, `-256.webp`, `-512.webp`, `-1024.webp`. Keep alpha, sufficient edge padding, and actual pixel dimensions. Preserve PNG masters and hashes in the Creations Vault. Do not publish paths until every variant is present.
- Responsive img srcset, async decoding, native lazy loading in collections, no external runtime dependencies, no per-pet WebGL canvas.
- Preserve art's original lighting, silhouette, colors and face. Premium art avoids the legacy landscape/grain/outline treatment; existing SVG pets remain supported.
- Four forms supported by the presentation layer; progression and ownership remain server authoritative. No new pet, purchase or evolution is unlocked by renderer code.
- Room redraws do not reset unchanged image sources. Existing CSS care reactions respect reduced motion. True facial expression changes require separate pose art or a rig, not just a filter.

## New artwork standard
Cute forms: expressive large eyes, round readable silhouette, oversized head and paws where appropriate, gentle highlights, tangible fur/skin/cloth and species-specific personality. Mature forms can become imposing without losing character identity. Avoid generic recolors, illegible small features, excessive glow, cropped ears/claws or repeated template faces. Each original needs an individual visual review at 128px and full size, plus profile/room overlay alignment checks.

## Status
Renderer, four consumers, page cache versions and CI regression coverage committed to main. Three renderer regression cases executed against fetched source in a JavaScript harness; four consumer scripts parsed (trial imports excluded from that syntax check). Full GitHub Actions, production/mobile visual QA and accessory fit verification are separate checks. Hollow Harvest binaries and persistent essence activation remain outstanding. Renderer cannot redraw old pet artwork automatically.
