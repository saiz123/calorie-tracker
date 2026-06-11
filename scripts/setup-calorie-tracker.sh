#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
ENV_FILE="$PROJECT_DIR/.env"

if [[ ! -f "$ENV_FILE" ]]; then
  cat > "$ENV_FILE" <<ENVVARS
PORT=3001
DB_PATH=/app/data/calorie-tracker.db
AUTH_MODE=password
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=$(node -e "const bcrypt=require('bcryptjs'); bcrypt.hash(process.argv[1], 10).then(v=>console.log(v))" "replace-with-a-strong-password")
JWT_SECRET=$(python3 - <<'PY'
import secrets
print(secrets.token_urlsafe(48))
PY
)
JWT_TTL=7d
CORS_ORIGIN=https://tracker.saitejakavuri.com
OPENFOODFACTS_BASE_URL=https://world.openfoodfacts.org/api/v2
ENVVARS
  echo "Created $ENV_FILE with a temporary password: replace-with-a-strong-password"
  echo "Please change it after first login."
else
  echo ".env already exists, leaving it unchanged."
fi

cd "$PROJECT_DIR"
npm install
npm install --workspace backend
npm install --workspace frontend
docker compose up -d --build

echo '--- docker compose ps ---'
docker compose ps

echo '--- local health check ---'
curl -fsS http://127.0.0.1:8080/api/health
