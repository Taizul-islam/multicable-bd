#!/bin/bash
set -e
chmod +x deploy-*.sh 2>/dev/null || true
echo "🚀 [WEBSITE] Pulling latest changes from GitHub..."
git stash 2>/dev/null || true
git pull origin main
chmod +x deploy-*.sh 2>/dev/null || true

echo "🌐 [WEBSITE] Rebuilding Customer Website..."
if [ -d "website_backend/website" ]; then
    cd website_backend/website
elif [ -d "website" ]; then
    cd website
fi

npm install
npm run build
pm2 delete proyazan-website 2>/dev/null || true
pm2 start npm --name "proyazan-website" -- start
pm2 save
echo "✨ [WEBSITE] Customer Website deployed successfully at https://media.proyazan.com!"
