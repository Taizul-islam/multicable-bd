#!/bin/bash
set -e
chmod +x deploy-*.sh 2>/dev/null || true
echo "🚀 [WEBSITE] Pulling latest changes from GitHub..."
git stash
git pull origin main
chmod +x deploy-*.sh 2>/dev/null || true

echo "🌐 [WEBSITE] Rebuilding Customer Website..."
cd website
rm -rf .next node_modules package-lock.json
npm install
npm run build
pm2 delete proyazan-website 2>/dev/null || true
pm2 start npm --name "proyazan-website" -- start
pm2 save
echo "✨ [WEBSITE] Customer Website deployed successfully!"
