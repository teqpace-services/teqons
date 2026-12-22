#!/bin/sh
# Builds the site and publishes dist/site to the gh-pages branch (GitHub Pages).
set -e
cd "$(dirname "$0")/.."
# --quick: keep the sticker files already in dist/stickers, for when no sticker has changed.
[ "$1" = --quick ] || node scripts/stickers.mjs --chat
npm run build
remote=$(git remote get-url origin)
tmp=$(mktemp -d)
for f in index.html icon section pages.css og.png favicon.svg sitemap.xml robots.txt; do cp -R "dist/site/$f" "$tmp/"; done
sips -z 180 180 brand/teqons-app-icon.png --out "$tmp/apple-touch-icon.png" >/dev/null
mkdir "$tmp/stickers" && cp dist/stickers/*.zip "$tmp/stickers/" && cp -R dist/stickers/preview "$tmp/stickers/"
# Own address: point its DNS at teqpace-services.github.io first, then put the name in site/CNAME.
[ -f site/CNAME ] && cp site/CNAME "$tmp/"
touch "$tmp/.nojekyll"
cd "$tmp"
git init -q -b gh-pages
git add -A
git commit -q -m "Site from $(git -C "$OLDPWD" rev-parse --short HEAD)"
git push -q -f "$remote" gh-pages
cd - >/dev/null && rm -rf "$tmp"
echo "Published to gh-pages."
