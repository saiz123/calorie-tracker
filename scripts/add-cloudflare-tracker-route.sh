#!/usr/bin/env bash
set -euo pipefail

CONFIG="/etc/cloudflared/config.yml"
BACKUP="/etc/cloudflared/config.yml.bak.$(date -u +%Y%m%dT%H%M%SZ)"
HOSTNAME="tracker.saitejakavuri.com"
SERVICE="http://127.0.0.1:8080"

if [[ ! -f "$CONFIG" ]]; then
  echo "Config not found: $CONFIG" >&2
  exit 1
fi

sudo cp "$CONFIG" "$BACKUP"
echo "Backup created: $BACKUP"

python3 - <<'PY'
from pathlib import Path
config = Path('/etc/cloudflared/config.yml')
text = config.read_text()
host = 'tracker.saitejakavuri.com'
service = 'http://127.0.0.1:8080'
block = f"  - hostname: {host}\n    service: {service}\n\n"

if host in text:
    print('Route already exists; no change needed.')
    raise SystemExit(0)

needle = '  - service: http_status:404\n'
if needle not in text:
    raise SystemExit('Could not find fallback ingress rule to insert before.')

text = text.replace(needle, block + needle)
config.write_text(text)
print('Inserted tracker hostname route.')
PY

sudo cloudflared tunnel ingress validate --config "$CONFIG"
sudo systemctl restart cloudflared
sleep 2
sudo systemctl --no-pager --full status cloudflared | sed -n '1,40p'
echo '---'
sudo grep -n -A2 -B1 'tracker.saitejakavuri.com' "$CONFIG" || true
