#!/bin/sh
set -e

# Attendre la BDD via TCP
if [ -n "$DATABASE_URL" ]; then
  DB_HOST=$(echo "$DATABASE_URL" | sed -E 's|.*@([^:/]+).*|\1|')
  DB_PORT=$(echo "$DATABASE_URL" | sed -E 's|.*:([0-9]+)/.*|\1|')
  DB_PORT=${DB_PORT:-5432}

  echo "Waiting for database at $DB_HOST:$DB_PORT..."
  until nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null; do
    sleep 2
  done
  echo "Database reachable."
else
  echo "WARNING: DATABASE_URL not set."
fi

# Lancer les migrations
echo "Running migrations..."
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

# Démarrer FrankenPHP
exec frankenphp run --config /etc/caddy/Caddyfile
