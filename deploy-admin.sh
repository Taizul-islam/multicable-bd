#!/bin/bash
set -e
chmod +x deploy-*.sh 2>/dev/null || true
echo "🚀 [ADMIN] Pulling latest changes from GitHub..."
git stash
git pull origin main
chmod +x deploy-*.sh 2>/dev/null || true

echo "🛡️ [ADMIN] Rebuilding Admin Dashboard..."
cd admin_dashboard
rm -rf .next node_modules package-lock.json
npm install
npm run build
pm2 delete proyazan-admin 2>/dev/null || true
pm2 start npm --name "proyazan-admin" -- start -- -p 3001
pm2 save
echo "✨ [ADMIN] Admin Dashboard deployed successfully!"
