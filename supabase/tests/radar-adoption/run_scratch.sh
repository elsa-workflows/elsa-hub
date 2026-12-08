#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
STAGE="$(mktemp -d /tmp/radar-adoption-test.XXXXXX)"
PORT=55440
PG_BIN="$(dirname "$(readlink -f "$(command -v initdb)")")"
RUN=()
if [[ $(id -u) = 0 ]]; then chown nobody "$STAGE"; RUN=(runuser -u nobody --); fi
"${RUN[@]}" "$PG_BIN/initdb" -D "$STAGE/data" -A trust --no-locale > "$STAGE/init.log"
trap '"${RUN[@]}" "$PG_BIN/pg_ctl" -D "$STAGE/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$STAGE"' EXIT
"${RUN[@]}" "$PG_BIN/pg_ctl" -D "$STAGE/data" -l "$STAGE/postgres.log" -o "-k $STAGE -p $PORT -h 127.0.0.1" start
USER_NAME="$("${RUN[@]}" id -un)"
PSQL=(psql -X -v ON_ERROR_STOP=1 -h "$STAGE" -p "$PORT" -U "$USER_NAME")
"${PSQL[@]}" -d postgres -c 'CREATE DATABASE radar_adoption_test;'
"${PSQL[@]}" -d radar_adoption_test -f "$ROOT/supabase/tests/radar-adoption/prelude.sql"
"${PSQL[@]}" -d radar_adoption_test -f "$ROOT/supabase/migrations/20261204132248_d9f5d551-b290-46f3-9f05-000681b47c13.sql"
"${PSQL[@]}" -d radar_adoption_test -f "$ROOT/supabase/tests/radar-adoption/rls.sql"