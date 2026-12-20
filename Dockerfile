FROM dunglas/frankenphp:1-php8.3

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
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

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY Caddyfile /etc/caddy/Caddyfile
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENV SERVER_NAME=":80"

ENTRYPOINT ["docker-entrypoint.sh"]
