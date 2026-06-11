#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
ENV_FILE="$PROJECT_DIR/.env"
USERNAME="admin"
PASSWORD="replace-with-a-strong-password"

cd "$PROJECT_DIR"

echo '--- backend env ---'
docker compose exec backend sh -lc 'echo AUTH_MODE=$AUTH_MODE; echo ADMIN_USERNAME=$ADMIN_USERNAME; echo ADMIN_PASSWORD_HASH=${ADMIN_PASSWORD_HASH:0:20}...'

echo
echo '--- local login API test before fix ---'
set +e
curl -sS -X POST http://127.0.0.1:8088/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"replace-with-a-strong-password"}'
echo
set -e

echo
echo '--- regenerating hash inside backend runtime ---'
HASH=$(docker compose exec -T backend node -e "import bcrypt from 'bcryptjs'; bcrypt.hash(process.argv[1], 10).then(v=>console.log(v))" "$PASSWORD" | tr -d '\r\n')

echo '--- updating .env ---'
python3 - <<PY
from pathlib import Path
p = Path('$ENV_FILE')
text = p.read_text().splitlines()
out = []
for line in text:
    if line.startswith('AUTH_MODE='):
        out.append('AUTH_MODE=password')
    elif line.startswith('ADMIN_USERNAME='):
        out.append('ADMIN_USERNAME=$USERNAME')
    elif line.startswith('ADMIN_PASSWORD_HASH='):
        out.append('ADMIN_PASSWORD_HASH=$HASH')
    else:
        out.append(line)
p.write_text('\n'.join(out) + '\n')
print('Wrote fresh runtime-generated bcrypt hash.')
PY

echo
echo '--- restarting stack ---'
docker compose down
docker compose up -d --build
sleep 5

echo
echo '--- local login API test after fix ---'
curl -sS -X POST http://127.0.0.1:8088/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"replace-with-a-strong-password"}'
echo

echo
echo '--- final credentials ---'
echo "username: $USERNAME"
echo "password: $PASSWORD"
