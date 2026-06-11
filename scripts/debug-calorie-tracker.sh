#!/usr/bin/env bash
set -euo pipefail
cd /home/saikali/.openclaw/workspace/calorie-tracker

echo '--- docker compose ps ---'
docker compose ps || true

echo
echo '--- backend logs ---'
docker compose logs backend --tail=200 || true

echo
echo '--- frontend logs ---'
docker compose logs frontend --tail=100 || true

echo
echo '--- .env (redacted) ---'
python3 - <<'PY'
from pathlib import Path
p = Path('/home/saikali/.openclaw/workspace/calorie-tracker/.env')
if not p.exists():
    print('.env missing')
    raise SystemExit(0)
for line in p.read_text().splitlines():
    if line.startswith(('ADMIN_PASSWORD_HASH=', 'JWT_SECRET=')):
        key = line.split('=', 1)[0]
        print(f'{key}=<redacted>')
    else:
        print(line)
PY
