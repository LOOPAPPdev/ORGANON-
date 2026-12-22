#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/env.sh"
python3 -I "$HERE/scripts/inventory.py" "$CORE" "$HERE/inventory"
