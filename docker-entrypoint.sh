#!/bin/sh
set -e

# 1. Installer les dépendances si vendor/ absent
if [ ! -f vendor/autoload.php ]; then
  echo "Installing composer dependencies..."
  composer install --no-dev --optimize-autoloader --no-interaction
fi

# 2. Attendre la BDD via TCP (sans Symfony, donc fonctionne même sans vendor)
if [ -n "$DATABASE_URL" ]; then
  # Extraire host:port depuis postgresql://user:pass@host:port/db
  DB_HOST=$(echo "$DATABASE_URL" | sed -E 's|.*@([^:/]+).*|\1|')
  DB_PORT=$(echo "$DATABASE_URL" | sed -E 's|.*:([0-9]+)/.*|\1|')
  DB_PORT=${DB_PORT:-5432}

  echo "Waiting for database at $DB_HOST:$DB_PORT..."
  until nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null; do
    sleep 2
  done
  echo "Database reachable."
else
  echo "WARNING: DATABASE_URL is not set, skipping database wait."
fi

# 3. Lancer les migrations
echo "Running migrations..."
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

# 4. Démarrer FrankenPHP
echo "Starting FrankenPHP..."
exec frankenphp run --config /etc/caddy/Caddyfile
