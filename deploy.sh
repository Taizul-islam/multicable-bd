#!/bin/bash
# ====================================================
# PROYAZAN MEDIA - ONE-COMMAND PRODUCTION DEPLOY SCRIPT
# ====================================================

set -e

echo "🚀 [1/5] Pulling latest changes from GitHub..."
git stash
git pull origin main

echo "🐍 [2/5] Updating Backend Python dependencies & restarting..."
cd backend
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi
source .venv/bin/activate
pip install -r requirements.txt
pm2 restart proyazan-backend || pm2 start .venv/bin/python --name "proyazan-backend" -- -m uvicorn app.main:app --host 0.0.0.0 --port 8000

echo "🌐 [3/5] Rebuilding Customer Website..."
cd ../website
rm -rf .next node_modules package-lock.json
npm install
npm run build
pm2 restart proyazan-website || pm2 start npm --name "proyazan-website" -- start

echo "🛡️ [4/5] Rebuilding Admin Dashboard..."
cd ../admin_dashboard
rm -rf .next node_modules package-lock.json
npm install
npm run build
pm2 restart proyazan-admin || pm2 start npm --name "proyazan-admin" -- start -- -p 3001

echo "💾 [5/5] Saving PM2 state..."
pm2 save

echo "✨ ===================================================="
echo "✨ Proyazan Media deployed and restarted successfully!"
echo "✨ ===================================================="
