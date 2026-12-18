#!/usr/bin/env bash
# Dumps the MySQL database from the running compose stack to backups/nss_connect-<timestamp>.sql
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
mkdir -p backups
out="backups/nss_connect-$(date +%Y%m%d-%H%M%S).sql"
docker compose exec -T db mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "${MYSQL_DATABASE:-nss_connect}" > "$out"
echo "Backup written to $out"
