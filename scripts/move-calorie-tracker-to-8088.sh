#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"
COMPOSE_FILE="$PROJECT_DIR/docker-compose.yml"
CF_CONFIG="/etc/cloudflared/config.yml"

python3 - <<'PY'
from pathlib import Path
compose = Path('/home/saikali/.openclaw/workspace/calorie-tracker/docker-compose.yml')
text = compose.read_text()
text = text.replace('      - "8080:80"', '      - "8088:80"')
compose.write_text(text)
print('Updated docker-compose.yml: 8080 -> 8088')
PY

if sudo test -f "$CF_CONFIG"; then
  sudo python3 - <<'PY'
from pathlib import Path
p = Path('/etc/cloudflared/config.yml')
text = p.read_text()
text = text.replace('service: http://127.0.0.1:8080', 'service: http://127.0.0.1:8088')
p.write_text(text)
print('Updated cloudflared config: 8080 -> 8088')
PY
  sudo systemctl restart cloudflared
fi

cd "$PROJECT_DIR"
docker compose down
docker compose up -d --build

echo '--- docker compose ps ---'
docker compose ps

echo '--- health on 8088 ---'
curl -fsS http://127.0.0.1:8088/api/health
