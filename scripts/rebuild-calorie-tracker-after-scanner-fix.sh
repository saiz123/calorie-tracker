#!/usr/bin/env bash
set -euo pipefail
cd /home/saikali/.openclaw/workspace/calorie-tracker

docker compose down
docker compose up -d --build
sleep 5

echo '--- compose ps ---'
docker compose ps

echo '--- local health ---'
curl -fsS http://127.0.0.1:8088/api/health
