#!/usr/bin/env bash
# Build the site into the repository root (index.html + assets/) and push main.
# GitHub Pages serves main's root at https://yandapallisai.github.io/aimegos-portfolio/
set -euo pipefail
cd "$(dirname "$0")/.."

# Page folders generated for each route (about/, services/...).
ROUTE_DIRS=$(node -e "const r=require('./src/content/routes.json');console.log([...new Set(r.map(x=>x.path.split('/')[1]).filter(Boolean))].join(' '))")

rm -rf assets index.html 404.html $ROUTE_DIRS
npm run build
cp index.html 404.html
touch .nojekyll

# Give every route its own index.html so Pages serves it with a 200 status.
node -e "
const fs=require('fs');
for (const r of require('./src/content/routes.json')) {
  if (r.path === '/') continue;
  const dir = '.' + r.path;
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync('index.html', dir + 'index.html');
}"

git add index.html 404.html assets .nojekyll $ROUTE_DIRS
if git diff --cached --quiet; then
  echo "Build unchanged; nothing to deploy"
  exit 0
fi
git commit -q -m "Deploy site build"
git push origin main
echo "Deployed to main (GitHub Pages)"
