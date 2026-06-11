#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
ENV_FILE="$PROJECT_DIR/.env"
NEW_USERNAME="admin"
# Replace this before running if you want a deterministic hash.
KNOWN_HASH='replace-with-a-bcrypt-hash'

if [[ ! -f "$ENV_FILE" ]]; then
  echo ".env not found: $ENV_FILE" >&2
  exit 1
fi

python3 - <<'PY'
from pathlib import Path
p = Path('/home/saikali/.openclaw/workspace/calorie-tracker/.env')
text = p.read_text().splitlines()
out = []
seen_user = False
seen_hash = False
for line in text:
    if line.startswith('ADMIN_USERNAME='):
        out.append('ADMIN_USERNAME=admin')
        seen_user = True
    elif line.startswith('ADMIN_PASSWORD_HASH='):
        out.append('ADMIN_PASSWORD_HASH=replace-with-a-bcrypt-hash')
        seen_hash = True
    else:
        out.append(line)
if not seen_user:
    out.append('ADMIN_USERNAME=admin')
if not seen_hash:
    out.append('ADMIN_PASSWORD_HASH=replace-with-a-bcrypt-hash')
p.write_text('\n'.join(out) + '\n')
print('Updated .env credentials with known hash.')
PY

cd "$PROJECT_DIR"
docker compose up -d --build

echo '--- login credentials ---'
echo 'username: admin'
echo 'password: replace-with-a-strong-password'
