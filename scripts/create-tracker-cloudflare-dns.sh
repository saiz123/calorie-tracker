#!/usr/bin/env bash
set -euo pipefail

TUNNEL_NAME="casaos"
HOSTNAME="tracker.saitejakavuri.com"

cloudflared tunnel route dns "$TUNNEL_NAME" "$HOSTNAME"

echo '---'
echo 'If successful, wait about 15-60 seconds, then test:'
echo "curl -I https://$HOSTNAME"
