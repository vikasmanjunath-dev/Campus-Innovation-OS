#!/bin/sh
# Database dump with a restore check, plus the evidence files when the service key is set.
#   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... also copies them to <directory>/evidence
#   DATABASE_URL=... sh scripts/backup.sh <output directory>
#   ... RESTORE_URL=<connection to an EMPTY scratch database> also restores there and compares row counts.
set -eu
umask 077 # the dump holds personal data
: "${DATABASE_URL:?set DATABASE_URL}"
OUT=${1:?usage: sh scripts/backup.sh <output directory>}
mkdir -p "$OUT"
FILE="$OUT/campus-$(date +%Y%m%d-%H%M%S).dump"
pg_dump -Fc -f "$FILE" "$DATABASE_URL"
echo "wrote $FILE"
if [ -n "${SUPABASE_SERVICE_ROLE_KEY:-}" ]; then
  node "$(dirname "$0")/backup-evidence.mjs" "$OUT/evidence"
else
  echo "WARNING: evidence files NOT backed up (set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)" >&2
fi
[ -n "${RESTORE_URL:-}" ] || exit 0

Q="select (select count(*) from auth.users), (select count(*) from public.projects), (select count(*) from public.achievements), (select count(*) from public.reviews), (select count(*) from pg_policies where schemaname='public')"
[ "$(psql "$RESTORE_URL" -tAc "select count(*) from pg_tables where schemaname='public'")" = "0" ] || { echo "RESTORE_URL is not empty; refusing"; exit 1; }
pg_restore -d "$RESTORE_URL" "$FILE"
A=$(psql "$DATABASE_URL" -tAc "$Q")
B=$(psql "$RESTORE_URL" -tAc "$Q")
echo "source $A"
echo "restored $B"
[ "$A" = "$B" ] && echo "restore matches"
