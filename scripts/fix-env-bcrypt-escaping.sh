#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
ENV_FILE="$PROJECT_DIR/.env"
USERNAME="admin"
PASSWORD="replace-with-a-strong-password"

cd "$PROJECT_DIR"

HASH=$(docker compose run --rm backend node -e "import bcrypt from 'bcryptjs'; bcrypt.hash(process.argv[1], 10).then(v=>console.log(v))" "$PASSWORD" | tail -n 1 | tr -d '\r\n')
ESCAPED_HASH=${HASH//$/$$}

python3 - <<PY
from pathlib import Path
p = Path('$ENV_FILE')
text = p.read_text().splitlines()
out = []
seen_auth = False
seen_user = False
seen_hash = False
for line in text:
    if line.startswith('AUTH_MODE='):
        out.append('AUTH_MODE=password')
        seen_auth = True
    elif line.startswith('ADMIN_USERNAME='):
        out.append('ADMIN_USERNAME=$USERNAME')
        seen_user = True
    elif line.startswith('ADMIN_PASSWORD_HASH='):
        out.append('ADMIN_PASSWORD_HASH=$ESCAPED_HASH')
        seen_hash = True
    else:
        out.append(line)
if not seen_auth:
    out.append('AUTH_MODE=password')
if not seen_user:
    out.append('ADMIN_USERNAME=$USERNAME')
if not seen_hash:
    out.append('ADMIN_PASSWORD_HASH=$ESCAPED_HASH')
p.write_text('\n'.join(out) + '\n')
print('Updated .env with escaped bcrypt hash for Docker Compose.')
PY

docker compose down
docker compose up -d --build
sleep 5

echo '--- login API test ---'
curl -sS -X POST http://127.0.0.1:8088/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"replace-with-a-strong-password"}'
echo

echo '--- final credentials ---'
echo "username: $USERNAME"
echo "password: $PASSWORD"
