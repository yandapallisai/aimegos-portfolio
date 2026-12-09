#!/usr/bin/env bash
# Build the site and publish dist/ to the gh-pages branch (GitHub Pages).
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE_URL="$(git remote get-url origin)"
npm run build
touch dist/.nojekyll
cp dist/index.html dist/404.html

cd dist
rm -rf .git
git init -q
git checkout -q -b gh-pages
git add -A
git commit -q -m "Deploy $(git -C .. rev-parse --short HEAD)"
git push -f "$REMOTE_URL" gh-pages
rm -rf .git
echo "Deployed to gh-pages"
