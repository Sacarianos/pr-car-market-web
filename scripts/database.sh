#!/usr/bin/env bash
# Builds the online database, or brings it up to date. Run it from the root of this project.
#
#   OWNER_URL=postgresql://... scripts/database.sh           runs the new files of database/
#   OWNER_URL=postgresql://... scripts/database.sh sign-ins  gives new passwords to the website and
#                                                            the laptop, and saves both addresses
#
# The addresses go to ~/.config/pr-car-market, which only you can read. The old ones stop working.
set -euo pipefail
: "${OWNER_URL:?the address of the database, as its owner}"
sql() { psql "$OWNER_URL" --no-psqlrc --quiet --tuples-only --no-align --set ON_ERROR_STOP=1 "$@"; }

if [ "${1:-}" = sign-ins ]; then
  folder="$HOME/.config/pr-car-market"
  mkdir -p "$folder"
  chmod 700 "$folder"
  for role in website uploader; do
    password="$(openssl rand -hex 32)"
    sql <<<"alter role $role login password '$password'"
    file="$folder/$role.url"
    (umask 077 && sed -E "s#^(postgres(ql)?://)[^@]+@#\1$role:$password@#" <<<"$OWNER_URL" > "$file")
    echo "saved $file"
  done
  exit
fi

# Its own schema, so the website and the laptop can't see it.
sql -c "set client_min_messages = warning;
  create schema if not exists upkeep;
  create table if not exists upkeep.done (file text primary key, at timestamptz default now())"
for path in $(find database -name '*.sql' | sort --version-sort); do
  file="$(basename "$path")"
  if [ -n "$(sql -c "select 1 from upkeep.done where file = '$file'")" ]; then
    echo "already there: $file"
  else
    sql --single-transaction -f "$path" -c "insert into upkeep.done (file) values ('$file')"
    echo "done: $file"
  fi
done
