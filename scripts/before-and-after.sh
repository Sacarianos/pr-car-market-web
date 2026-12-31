#!/usr/bin/env bash
# Pictures of every page that looks different from another version of the site.
#
#   scripts/before-and-after.sh main .scratch/pictures
#
# Pages come from each version's own site map, so new and removed pages show up too.
set -euo pipefail

before_version=$1
changed=$(realpath -m "$2")
work=$(mktemp -d)
server=""

stop() {
  if [ -n "$server" ]; then kill "$server" 2>/dev/null || true; fi
  server=""
}
trap 'stop; git worktree remove --force "$work/site" 2>/dev/null || true' EXIT

take() { # <site folder> <port> <picture folder>
  (cd "$1" && pnpm install --frozen-lockfile --prefer-offline && pnpm build) > "$work/log" 2>&1 ||
    { cat "$work/log"; return 1; }
  if curl -s -o /dev/null "http://localhost:$2"; then echo "Port $2 is taken" >&2; return 1; fi
  # Straight to Next.js, not through pnpm, so that `kill` reaches the server.
  (cd "$1" && exec node node_modules/next/dist/bin/next start -p "$2") > "$work/log" 2>&1 &
  server=$!
  curl -sf --retry 30 --retry-delay 1 --retry-connrefused -o /dev/null "http://localhost:$2/sitemap.xml" ||
    { cat "$work/log"; return 1; }
  kill -0 "$server"
  node scripts/pictures.ts take "http://localhost:$2" "$3"
  stop
}

git worktree add --quiet --detach "$work/site" "$before_version"
take "$work/site" 3301 "$work/before"
take . 3302 "$work/after"
node scripts/pictures.ts compare "$work/before" "$work/after" "$changed"
