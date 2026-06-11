#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <barcode>" >&2
  exit 1
fi

BARCODE="$1"
PROJECT_DIR="/home/saikali/.openclaw/workspace/calorie-tracker"

cd "$PROJECT_DIR"

echo '--- backend logs (recent) ---'
docker compose logs backend --tail=80 || true

echo
echo '--- direct OpenFoodFacts check from backend container ---'
docker compose exec -T backend node -e "const barcode=process.argv[1]; fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(barcode)+'.json').then(r=>r.text()).then(t=>console.log(t)).catch(e=>{console.error(e); process.exit(1);});" "$BARCODE"
