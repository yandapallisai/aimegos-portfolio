#!/usr/bin/env bash
# Build the site into the repository root (index.html + assets/) and push main.
# GitHub Pages serves main's root at https://yandapallisai.github.io/aimegos-portfolio/
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf assets index.html 404.html
npm run build
cp index.html 404.html
touch .nojekyll

git add index.html 404.html assets .nojekyll
if git diff --cached --quiet; then
  echo "Build unchanged; nothing to deploy"
  exit 0
fi
git commit -q -m "Deploy site build"
git push origin main
echo "Deployed to main (GitHub Pages)"
