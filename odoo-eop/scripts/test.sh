#!/usr/bin/env bash
# Install EOP modules on a throwaway database and run their tests (tag: eop). Exit != 0 on failure.
set -euo pipefail
source "$(dirname "$0")/env.sh"
TDB="${DB}_test_$$"
LOG="$(mktemp)"
"$PY" "$CORE/odoo-bin" "${DB_ARGS[@]}" --addons-path "$ADDONS" -d "$TDB" -i "$EOP_MODULES" \
  --test-enable --test-tags "/eop_theme,/eop_core,/eop_project" --stop-after-init --http-port "${ODOO_TEST_PORT:-8079}" \
  --log-level=test 2>&1 | tee "$LOG" | grep -E "ERROR|FAIL|tests? .*(passed|failed)|Ran |eop" || true
dropdb --if-exists -w "$TDB" 2>/dev/null || true
if grep -qE " (ERROR|CRITICAL) " "$LOG"; then echo "test.sh: FAILED (log: $LOG)"; exit 1; fi
echo "test.sh: OK"
