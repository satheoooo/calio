#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/dev.sh smoke
grep -q 'CALIO PASS' dist/smoke.log || { echo 'Uji GNOME gagal. Periksa dist/smoke.log'; exit 1; }
if grep -E 'CALIO FAIL|JS ERROR|Calio/cleanup|Calio/widget|Gjs-CRITICAL|St-CRITICAL|Clutter-CRITICAL|Theme parsing error' dist/smoke.log; then exit 1; fi
