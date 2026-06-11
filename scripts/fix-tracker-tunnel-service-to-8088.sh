#!/usr/bin/env bash
set -euo pipefail

CONFIG="/etc/cloudflared/config.yml"
BACKUP="/etc/cloudflared/config.yml.bak.$(date -u +%Y%m%dT%H%M%SZ)"

sudo cp "$CONFIG" "$BACKUP"
echo "Backup created: $BACKUP"

sudo python3 - <<'PY'
from pathlib import Path
p = Path('/etc/cloudflared/config.yml')
text = p.read_text()
old = "  - hostname: tracker.saitejakavuri.com\n    service: http://127.0.0.1:8080\n"
new = "  - hostname: tracker.saitejakavuri.com\n    service: http://127.0.0.1:8088\n"
if new in text:
    print('Tracker tunnel already points to 8088.')
elif old in text:
    text = text.replace(old, new)
    p.write_text(text)
    print('Updated tracker tunnel service to 8088.')
else:
    raise SystemExit('Could not find tracker tunnel block to update.')
PY

sudo systemctl restart cloudflared
sleep 2
sudo systemctl --no-pager --full status cloudflared | sed -n '1,30p'
echo '---'
sudo grep -n -A2 -B1 'tracker.saitejakavuri.com' "$CONFIG" || true
