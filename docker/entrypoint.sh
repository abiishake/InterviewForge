#!/bin/sh
# Gives the unprivileged "app" user write access to the SQLite files and cookie keys in /data,
# then drops root privileges before starting the application.
# /data is normally the git checkout's data folder, so never chown it recursively: the Markdown
# files in it must stay owned by the host user or "git pull" fails.
set -e
if [ "$(id -u)" = "0" ]; then
  mkdir -p /data/keys
  # SQLite creates its -wal and -shm files next to the database, so the folder itself is group writable.
  { chgrp app /data && chmod g+w /data && chown -R app:app /data/keys &&
    find /data -maxdepth 1 -type f -name '*.db*' -exec chown app:app {} +; } 2>/dev/null ||
    echo "warning: could not set ownership in /data; make sure it is writable by UID $(id -u app)"
  exec setpriv --reuid=app --regid=app --init-groups dotnet /app/InterviewForge.Api.dll "$@"
fi
exec dotnet /app/InterviewForge.Api.dll "$@"
