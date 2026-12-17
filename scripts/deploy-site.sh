#!/bin/sh
# Builds the site and publishes dist/site to the gh-pages branch (GitHub Pages).
set -e
cd "$(dirname "$0")/.."
npm run build
remote=$(git remote get-url origin)
tmp=$(mktemp -d)
cp dist/site/index.html "$tmp/"
touch "$tmp/.nojekyll"
cd "$tmp"
git init -q -b gh-pages
git add -A
git commit -q -m "Site from $(git -C "$OLDPWD" rev-parse --short HEAD)"
git push -q -f "$remote" gh-pages
cd - >/dev/null && rm -rf "$tmp"
echo "Published to gh-pages."
