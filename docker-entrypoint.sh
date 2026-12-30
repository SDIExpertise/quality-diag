#!/bin/sh
set -e

echo "Running migrations..."
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

echo "Importing legacy content (idempotent)..."
php bin/console app:legacy:import --no-interaction || true

echo "Ensuring admin user (if ADMIN_EMAIL/ADMIN_PASSWORD set)..."
php bin/console app:admin:create --no-interaction || true

echo "Clearing & warming up Symfony cache..."
rm -rf var/cache/prod
php bin/console cache:warmup --env=prod --no-interaction

echo "Installing bundle assets & compiling AssetMapper..."
php bin/console assets:install public --no-interaction
php bin/console asset-map:compile

exec frankenphp run --config /etc/caddy/Caddyfile
