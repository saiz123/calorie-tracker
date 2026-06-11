#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
ENV_FILE="$PROJECT_DIR/.env"
USERNAME="admin"
PASSWORD="replace-with-a-strong-password"

python3 - <<PY
from pathlib import Path
p = Path('$ENV_FILE')
text = p.read_text().splitlines()
out = []
seen_auth = False
seen_user = False
seen_pass = False
for line in text:
    if line.startswith('AUTH_MODE='):
        out.append('AUTH_MODE=password')
        seen_auth = True
    elif line.startswith('ADMIN_USERNAME='):
        out.append('ADMIN_USERNAME=$USERNAME')
        seen_user = True
    elif line.startswith('ADMIN_PASSWORD='):
        out.append('ADMIN_PASSWORD=$PASSWORD')
        seen_pass = True
    elif line.startswith('ADMIN_PASSWORD_HASH='):
        continue
    else:
        out.append(line)
if not seen_auth:
    out.append('AUTH_MODE=password')
if not seen_user:
    out.append('ADMIN_USERNAME=$USERNAME')
if not seen_pass:
    out.append('ADMIN_PASSWORD=$PASSWORD')
p.write_text('\n'.join(out) + '\n')
print('Updated .env to plain-password auth mode.')
PY

cd "$PROJECT_DIR"
docker compose down
docker compose up -d --build
sleep 5

echo '--- local login API test ---'
curl -sS -X POST http://127.0.0.1:8088/api/auth/login \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}"
echo

echo '--- credentials ---'
echo "username: $USERNAME"
echo "password: $PASSWORD"
