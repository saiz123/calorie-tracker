#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
BACKEND_PKG="$PROJECT_DIR/backend/package.json"

python3 - <<'PY'
import json
from pathlib import Path
p = Path('/home/saikali/.openclaw/workspace/calorie-tracker/backend/package.json')
data = json.loads(p.read_text())
deps = data.setdefault('dependencies', {})
deps['date-fns'] = '^4.1.0'
p.write_text(json.dumps(data, indent=2) + '\n')
print('Added date-fns to backend/package.json')
PY

cd "$PROJECT_DIR"
npm install --workspace backend
docker compose down
docker compose up -d --build

echo '--- docker compose ps ---'
docker compose ps

echo '--- backend logs ---'
docker compose logs backend --tail=80 || true

echo '--- local health ---'
curl -fsS http://127.0.0.1:8080/api/health
