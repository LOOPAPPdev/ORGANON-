#!/usr/bin/env bash
# Manage the Odoo Community core OUTSIDE this repo (never committed, never edited).
#   core.sh fetch     clone the pinned commit into $ODOO_CORE_DIR
#   core.sh upgrade   move the pin to the branch HEAD, then run test.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
source "$HERE/CORE.lock"
CORE="${ODOO_CORE_DIR:-$HERE/.core/odoo}"

fetch() {
  if [ ! -d "$CORE/.git" ]; then
    git clone --branch "$ODOO_BRANCH" --depth 1 "$ODOO_REPO" "$CORE"
  fi
  git -C "$CORE" fetch --depth 1 origin "$ODOO_COMMIT"
  git -C "$CORE" checkout --quiet "$ODOO_COMMIT"
  test -z "$(git -C "$CORE" status --porcelain)" || { echo "core.sh: core has local edits; refuse (never edit the core)"; exit 1; }
  echo "core.sh: core at $ODOO_BRANCH@${ODOO_COMMIT:0:12} in $CORE"
}

upgrade() {
  fetch
  git -C "$CORE" fetch --depth 1 origin "$ODOO_BRANCH"
  local new; new="$(git -C "$CORE" rev-parse FETCH_HEAD)"
  git -C "$CORE" checkout --quiet "$new"
  sed -i "s/^ODOO_COMMIT=.*/ODOO_COMMIT=$new/" "$HERE/CORE.lock"
  echo "core.sh: pin ${ODOO_COMMIT:0:12} -> ${new:0:12}; running EOP tests"
  "$HERE/scripts/test.sh"
}

case "${1:-fetch}" in fetch) fetch ;; upgrade) upgrade ;; *) echo "usage: core.sh fetch|upgrade"; exit 2 ;; esac
