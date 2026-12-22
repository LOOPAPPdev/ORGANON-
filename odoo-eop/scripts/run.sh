#!/usr/bin/env bash
# Run ORGANON EOP locally: http://localhost:8069 (login admin / admin on a new database).
set -euo pipefail
source "$(dirname "$0")/env.sh"
exec "$PY" "$CORE/odoo-bin" "${DB_ARGS[@]}" --addons-path "$ADDONS" -d "$DB" \
  -i "$EOP_MODULES" --without-demo=False --http-port "${ODOO_PORT:-8069}" "$@"
