#!/bin/sh
set -e

echo "Running migrations..."
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

echo "Importing legacy content (idempotent)..."
php bin/console app:legacy:import --no-interaction || true

echo "Compiling assets..."
php bin/console asset-map:compile

exec frankenphp run --config /etc/caddy/Caddyfile
