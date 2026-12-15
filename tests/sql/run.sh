#!/bin/sh
# Applies every migration to a throwaway PostgreSQL (Supabase auth/storage stubbed) and compares
# scenario output with tests/sql/expected. Also checks the consolidated schema applies.
# Usage: sh tests/sql/run.sh [--update]
set -eu
export LC_ALL=C
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
T="$ROOT/tests/sql"
TMP=$(mktemp -d)
PORT=${PGTEST_PORT:-54339}
trap 'pg_ctl -D "$TMP/db" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT
initdb -D "$TMP/db" -U postgres --auth=trust >/dev/null
pg_ctl -D "$TMP/db" -o "-p $PORT -k $TMP" -l "$TMP/log" start >/dev/null
sql() { db=$1; shift; psql -h "$TMP" -p "$PORT" -U postgres -d "$db" -X -q "$@"; }
fresh() {
  sql postgres -c "SET client_min_messages = warning" -c "DROP DATABASE IF EXISTS $1" -c "CREATE DATABASE $1"
  # Roles are cluster-wide, so skip creating them twice.
  sed 's/^CREATE ROLE anon; CREATE ROLE authenticated;//' "$T/stub.sql" | sql "$1" -v ON_ERROR_STOP=1
}
sql postgres -c "CREATE ROLE anon" -c "CREATE ROLE authenticated"

fresh consolidated
sql consolidated -v ON_ERROR_STOP=1 -f "$ROOT/supabase/production_schema_consolidated.sql" -f "$ROOT/supabase/seed.sql" >/dev/null 2>"$TMP/err" || { cat "$TMP/err"; exit 1; }
echo "ok consolidated schema"

status=0
for scenario in stages platform metrics access; do
  fresh "$scenario"
  for f in "$ROOT"/supabase/migrations/*.sql "$ROOT/supabase/seed.sql"; do
    sql "$scenario" -v ON_ERROR_STOP=1 -f "$f" >/dev/null 2>"$TMP/err" || { echo "FAIL $f"; cat "$TMP/err"; exit 1; }
  done
  if [ "$scenario" = access ]; then
    # Build real data with the stages scenario (its output is discarded), then run the access matrix in a new session.
    cat "$T/vars.sql" "$T/stages.sql" > "$TMP/seed-$scenario.sql"
    sql "$scenario" -v root="$ROOT" -f "$TMP/seed-$scenario.sql" >/dev/null 2>&1 || true
  fi
  cat "$T/vars.sql" "$T/$scenario.sql" > "$TMP/$scenario.sql"
  # Strip file positions, generated IDs and PL/pgSQL line numbers so output is stable.
  sql "$scenario" -v root="$ROOT" -f "$TMP/$scenario.sql" 2>&1 \
    | sed -E 's/^psql:[^ ]* //; /^CONTEXT:/d; /^DETAIL:/d; s/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/<id>/g' \
    | grep -v '^$' > "$TMP/$scenario.out" || true
  if [ "${1:-}" = "--update" ]; then
    cp "$TMP/$scenario.out" "$T/expected/$scenario.txt"; echo "updated $scenario"
  elif diff -u "$T/expected/$scenario.txt" "$TMP/$scenario.out"; then
    echo "ok $scenario"
  else
    echo "FAIL $scenario"; status=1
  fi
done
exit $status
