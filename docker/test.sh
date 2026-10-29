#!/bin/sh
set -eu
cd /var/www/html
exec env APP_ENV=testing BCRYPT_ROUNDS=4 DB_CONNECTION=sqlite DB_DATABASE=:memory: DB_URL= \
    CACHE_STORE=array SESSION_DRIVER=array QUEUE_CONNECTION=sync MAIL_MAILER=array \
    CCS_CMS_ADMIN_EMAIL= CCS_CMS_ADMIN_PASSWORD= CCS_SUPER_ADMIN_EMAIL= \
    CCS_SUPER_ADMIN_PASSWORD= CCS_FINES_EMAIL= CCS_FINES_PASSWORD= \
    php vendor/phpunit/phpunit/phpunit "$@"
