#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
ENV_FILE="$PROJECT_DIR/.env"
USERNAME="admin"
PASSWORD="replace-with-a-strong-password"

cd "$PROJECT_DIR"

docker compose run --rm backend node -e "import bcrypt from 'bcryptjs'; bcrypt.hash(process.argv[1], 10).then(v=>console.log(v))" "$PASSWORD" > /tmp/calorie_tracker_hash.txt
HASH=$(tr -d '\r\n' < /tmp/calorie_tracker_hash.txt)
rm -f /tmp/calorie_tracker_hash.txt

python3 - <<PY
from pathlib import Path
p = Path('$ENV_FILE')
text = p.read_text().splitlines()
out = []
seen_user = False
seen_hash = False
for line in text:
    if line.startswith('ADMIN_USERNAME='):
        out.append('ADMIN_USERNAME=$USERNAME')
        seen_user = True
    elif line.startswith('ADMIN_PASSWORD_HASH='):
        out.append('ADMIN_PASSWORD_HASH=' + '''$HASH''')
        seen_hash = True
    else:
        out.append(line)
if not seen_user:
    out.append('ADMIN_USERNAME=$USERNAME')
if not seen_hash:
    out.append('ADMIN_PASSWORD_HASH=' + '''$HASH''')
p.write_text('\n'.join(out) + '\n')
print('Updated .env with Docker-generated bcrypt hash.')
PY

docker compose up -d --build

echo '--- credentials ---'
echo "username: $USERNAME"
echo "password: $PASSWORD"
