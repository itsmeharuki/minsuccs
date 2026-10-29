# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS frontend
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY resources ./resources
COPY public ./public
COPY tsconfig.json vite.config.ts ./
RUN npm run build

FROM php:8.4-apache-bookworm AS app
ARG APP_UID=1000
ARG APP_GID=1000
RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip gosu sqlite3 libicu-dev libonig-dev libzip-dev libsqlite3-dev \
    libpng-dev libjpeg62-turbo-dev libwebp-dev libfreetype6-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" bcmath exif gd intl mbstring pdo_mysql pdo_sqlite zip pcntl opcache \
    && groupmod -o -g "$APP_GID" www-data && usermod -o -u "$APP_UID" -g "$APP_GID" www-data \
    && a2enmod rewrite headers && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf
COPY docker/php.ini /usr/local/etc/php/conf.d/ccs.ini
WORKDIR /var/www/html
ENV COMPOSER_ALLOW_SUPERUSER=1
ENV CACHE_STORE=file SESSION_DRIVER=file QUEUE_CONNECTION=sync STATAMIC_PRO_ENABLED=false
COPY composer.json composer.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts --no-autoloader
COPY . .
COPY --from=frontend /build/public/build ./public/build
RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views \
    storage/logs storage/app/private/docker storage/app/public database/runtime bootstrap/cache \
    && composer dump-autoload --optimize --no-interaction \
    && composer check-platform-reqs \
    && ln -s storage/app/private/docker/app.env .env \
    && ln -s /var/www/html/storage/app/public public/storage \
    && printf 'ServerName localhost\n' > /etc/apache2/conf-available/server-name.conf && a2enconf server-name \
    && chown -R www-data:www-data storage bootstrap/cache database/runtime content resources/blueprints resources/users resources/fieldsets resources/forms \
    && chmod +x docker/entrypoint.sh
EXPOSE 80
ENTRYPOINT ["/var/www/html/docker/entrypoint.sh"]
CMD ["apache2-foreground"]
