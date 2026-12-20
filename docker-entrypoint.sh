#!/bin/sh
set -e

echo "Running migrations..."
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

echo "Compiling assets..."
php bin/console asset-map:compile

exec frankenphp run --config /etc/caddy/Caddyfile
