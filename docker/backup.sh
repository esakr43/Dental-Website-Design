#!/bin/sh
# Backups into ./backups on the host:
#   db_<date>.dump   full database (bookings and all content), kept for KEEP_DAYS days
#   media/           every uploaded photo and video (new files are added, nothing is removed)
# Checks every hour and backs up whenever the newest copy is over a day old, so frequent
# restarts (power cuts) never skip a day. Copy the folder to an external drive from time to time.
set -eu
KEEP_DAYS="${KEEP_DAYS:-14}"
mkdir -p /backups/media

backup() {
  stamp="$(date +%Y-%m-%d_%H%M)"
  if pg_dump -h db -U "$PGUSER" -d "$PGDATABASE" -Fc -f "/backups/db_$stamp.dump.part"; then
    mv "/backups/db_$stamp.dump.part" "/backups/db_$stamp.dump"
    echo "[backup] database saved: db_$stamp.dump"
  else
    rm -f "/backups/db_$stamp.dump.part"
    echo "[backup] database backup FAILED at $stamp" >&2
    return 0
  fi
  # Copy only files not backed up yet (uploads never change in place; edits get new names).
  (cd /site-media && find . -type f | while read -r f; do
    if [ ! -e "/backups/media/$f" ]; then
      mkdir -p "$(dirname "/backups/media/$f")"
      cp -p "$f" "/backups/media/$f"
    fi
  done)
  echo "[backup] photos and videos synced"
  find /backups -maxdepth 1 -name 'db_*.dump' -mtime +"$KEEP_DAYS" -delete
}

# Let the site finish its first start (migrations, starting content) before the first copy.
sleep "${BACKUP_START_DELAY:-600}"
while true; do
  latest="$(ls -1t /backups/db_*.dump 2>/dev/null | head -n 1 || true)"
  if [ -z "$latest" ] || [ -n "$(find "$latest" -mmin +1440)" ]; then
    backup
  fi
  sleep 3600
done
