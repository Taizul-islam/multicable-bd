#!/bin/bash
set -e
chmod +x deploy-*.sh 2>/dev/null || true
echo "🚀 [ADMIN] Pulling latest changes from GitHub..."
git stash 2>/dev/null || true
git pull origin main
chmod +x deploy-*.sh 2>/dev/null || true

echo "🛡️ [ADMIN] Rebuilding Admin Dashboard..."
if [ -d "website_backend/admin_dashboard" ]; then
    cd website_backend/admin_dashboard
elif [ -d "admin_dashboard" ]; then
    cd admin_dashboard
fi

npm install
npm run build
pm2 delete proyazan-admin 2>/dev/null || true
pm2 start npm --name "proyazan-admin" -- start -- -p 3001
pm2 save
echo "✨ [ADMIN] Admin Dashboard deployed successfully at https://adminmedia.proyazan.com!"
