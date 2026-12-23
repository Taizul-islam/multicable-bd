#!/bin/bash
set -e
chmod +x deploy-*.sh 2>/dev/null || true
echo "🚀 [BACKEND] Pulling latest changes from GitHub..."
git stash 2>/dev/null || true
git pull origin main
chmod +x deploy-*.sh 2>/dev/null || true

echo "🐍 [BACKEND] Updating Python dependencies & restarting..."
if [ -d "website_backend/backend" ]; then
    cd website_backend/backend
elif [ -d "backend" ]; then
    cd backend
fi

if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi
source .venv/bin/activate
pip install -r requirements.txt
pm2 restart proyazan-backend 2>/dev/null || pm2 start .venv/bin/python --name "proyazan-backend" -- -m uvicorn app.main:app --host 0.0.0.0 --port 8000
pm2 save
echo "✨ [BACKEND] Backend API restarted successfully at https://apimedia.proyazan.com/api/v1!"
