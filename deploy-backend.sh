#!/bin/bash
set -e
chmod +x deploy-*.sh 2>/dev/null || true
echo "🚀 [BACKEND] Pulling latest changes from GitHub..."
git stash
git pull origin main
chmod +x deploy-*.sh 2>/dev/null || true

echo "🐍 [BACKEND] Updating Python dependencies & restarting..."
cd backend
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi
source .venv/bin/activate
pip install -r requirements.txt
pm2 restart proyazan-backend || pm2 start .venv/bin/python --name "proyazan-backend" -- -m uvicorn app.main:app --host 0.0.0.0 --port 8000
pm2 save
echo "✨ [BACKEND] Backend API restarted successfully!"
