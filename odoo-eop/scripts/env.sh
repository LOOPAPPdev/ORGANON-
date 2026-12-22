# Shared settings for run.sh / test.sh / inventory.sh. Override any value from the environment.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE="${ODOO_CORE_DIR:-$HERE/.core/odoo}"
PY="${ODOO_PYTHON:-$HERE/.core/venv/bin/python}"
DB="${ODOO_DB:-organon_eop}"
EOP_MODULES="eop_theme,eop_core,eop_project"
ADDONS="$CORE/odoo/addons,$CORE/addons,$HERE/addons"
export PGHOST="${PGHOST:-localhost}" PGUSER="${PGUSER:-odoo}" PGPASSWORD="${PGPASSWORD:-odoo}"
DB_ARGS=(--db_host "$PGHOST" --db_user "$PGUSER" --db_password "$PGPASSWORD")
[ -x "$CORE/odoo-bin" ] || { echo "core not found in $CORE: run scripts/core.sh fetch (or set ODOO_CORE_DIR)"; exit 1; }
node "$HERE/scripts/sync-ds.mjs" >/dev/null
