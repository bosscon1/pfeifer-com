#!/usr/bin/env bash
# Build the zip that is uploaded to the live pfeiferbuild.com web folder.
# Unlike the test site, this build allows search engines.
set -euo pipefail
cd "$(dirname "$0")/.."

# Use the FAQs as currently edited in Site admin, then put the committed list back.
seed=src/data/faqs-seed.json
backup="$(mktemp)"
cp "$seed" "$backup"
trap 'cp "$backup" "$seed"; rm -f "$backup"' EXIT
FAQ_SNAPSHOT_URL="${FAQ_SNAPSHOT_URL:-https://pfeiferbuild.com/api/bridge/faqs.php}" node scripts/fetch-faqs.mjs

# Same for page photos. If the download fails, the committed copy is used.
node scripts/fetch-inline-photos.mjs || true
node scripts/fetch-page-heroes.mjs || true

VITE_ALLOW_INDEXING=true VITE_PHP_CMS_ENABLED=true BASE_PATH=/ PORT=8080 npm run build:static
printf 'User-agent: *\nDisallow: /admin/\nDisallow: /login/\n\nSitemap: https://pfeiferbuild.com/sitemap.xml\n' > dist/client/robots.txt

out="$(cd ../.. && pwd)/exports/pfeifer-live-site.zip"
mkdir -p "$(dirname "$out")"
rm -f "$out"
# uploads/ and config.php belong to the server and are never packaged.
(cd dist/client && zip -qr "$out" . -x 'uploads/*' 'api/bridge/config.php')
echo "Created $out"
