#!/bin/sh
# Copies public/ to dist/ and fills in the site's own address, which WhatsApp needs for the preview picture.
set -eu
cd "$(dirname "$0")"
url="${SITE_URL:-${RENDER_EXTERNAL_URL:-http://localhost:8000}}"
url="${url%/}"
mb=$(awk -v b="$(wc -c < public/Church_Invitation.pdf)" 'BEGIN{printf "%.1f", b/1000000}')
rm -rf dist
cp -R public dist
for page in index invitation; do
  sed -e "s|__SITE_URL__|$url|g" -e "s|__PDF_MB__|$mb|g" "public/$page.html" > "dist/$page.html"
done
sed "s|__SITE_URL__|$url|g" public/event.ics > dist/event.ics
echo "Built dist/ for $url"
