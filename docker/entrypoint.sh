#!/bin/sh
# Starts the site: database migrations, the one-time starting content, a build when the code
# changed, then the production server.
set -e
cd /app

# The container starts as root only to hand the data folder (database and uploads, a shared
# volume) to the app user, then restarts this script without root rights.
if [ "$(id -u)" = "0" ]; then
  mkdir -p /app/data/media
  find /app/data ! -user node -exec chown node:node {} +
  exec setpriv --reuid=node --regid=node --init-groups sh "$0" "$@"
fi

echo "[gemstones] Applying database migrations…"
./node_modules/.bin/payload migrate

echo "[gemstones] Loading the starting content (only into an empty database)…"
./node_modules/.bin/payload run src/payload/seed/run.ts

if [ ! -f .next/BUILD_ID ] || [ "$(cat .next/SOURCE_REV 2>/dev/null)" != "$SOURCE_REV" ]; then
  echo "[gemstones] Building the site (a few minutes after each update)…"
  ./node_modules/.bin/next build
  echo "$SOURCE_REV" > .next/SOURCE_REV
fi

echo "[gemstones] Starting on port 3000."
exec ./node_modules/.bin/next start -H 0.0.0.0 -p 3000
