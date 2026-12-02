#!/usr/bin/env bash
set -euo pipefail
: "${CLOUDFLARE_ACCOUNT_ID:?Cloudflare account required}"
: "${CLOUDFLARE_API_TOKEN:?Cloudflare token required}"
umask 077
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
failed=0
while IFS=$'\t' read -r id url; do
  [[ "$id" =~ ^[a-z0-9-]+$ ]] || exit 1
  f="$tmp/$id.pdf"
  key="mind-of-madness/official/military-curated/$id.pdf"
  if ! curl --fail --silent --show-error --proto '=https' --connect-timeout 12 --max-time 90 --max-filesize 10485760 --output "$f" "$url"; then
    echo "::error::$id download failed"; failed=1; continue
  fi
  if [[ "$(head -c 5 "$f")" != '%PDF-' ]] || ! tail -c 2048 "$f" | grep -a -q '%%EOF'; then
    echo "::error::$id failed PDF structure checks"; failed=1; continue
  fi
  hash="$(sha256sum "$f" | cut -d ' ' -f 1)"
  if ! npx --yes wrangler@4 r2 object put "knightfall-personal-admin-vault/$key" --file "$f" --content-type application/pdf --remote; then
    echo "::error::$id upload failed"; failed=1; continue
  fi
  if ! npx --yes wrangler@4 r2 object get "knightfall-personal-admin-vault/$key" --file "$tmp/$id.readback" --remote || ! cmp -s "$f" "$tmp/$id.readback"; then
    echo "::error::$id readback failed"; failed=1; continue
  fi
  echo "VERIFIED $id $(wc -c < "$f") bytes SHA-256 $hash"
done <<'SOURCES'
army-ig-writing	https://ig.army.mil/Portals/101/Documents/IG%20Training%20Documents/DAIG_2025%20Correspondence%20and%20Reports%20Guide_web.pdf?ver=tD5_JdJC9pYy11ki077Fow%3D%3D
army-civilian-timeline	https://civilians.army.mil/pdfs/First%20Year.pdf
army-civilian-sponsor	https://www.usainscom.army.mil/Portals/132/Files/G1%20Onboarding/Sponsor%20Guide%20to%20Onboarding.pdf?ver=hdG6D8Vi96uyRSprPwod5A%3D%3D
army-usarec-checklist	https://recruiting.army.mil/Portals/15/Documents/Forms%20and%20Pubs/Onboarding/1-USAREC_Onboarding_Checklist_Downloadable_17Jul23.pdf?ver=JQnKeqO-Vx2ju5HxBsEwdA%3D%3D
SOURCES
exit "$failed"
