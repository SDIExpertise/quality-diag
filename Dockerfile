FROM dunglas/frankenphp:1.4-php8.3

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
        curl \
        unzip \
        netcat-openbsd \
        libicu-dev \
        libpq-dev \
        libzip-dev \
    && install-php-extensions \
        pdo_pgsql \
        intl \
        opcache \
        bcmath \
        zip \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

WORKDIR /app

COPY Caddyfile /etc/caddy/Caddyfile
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Copier le code et installer les dépendances au build
COPY composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-scripts

COPY . .
RUN composer run-script post-install-cmd --no-interaction 2>/dev/null || true

# Compile les assets Symfony AssetMapper pour la prod (ne nécessite pas de DB)
ARG APP_SECRET=placeholder
RUN APP_ENV=prod APP_SECRET=${APP_SECRET} DATABASE_URL="postgresql://x:x@localhost/x" \
    php bin/console asset-map:compile

ENV SERVER_NAME=":80"

ENTRYPOINT ["docker-entrypoint.sh"]
