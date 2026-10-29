#!/bin/sh
set -eu
cd /var/www/html
mkdir -p storage/app/private/docker storage/app/public/editorial storage/framework/cache/data \
    storage/framework/sessions storage/framework/views storage/logs database/runtime
# Named volumes only; source mounts retain the host developer's ownership.
chown www-data:www-data storage storage/app storage/app/private storage/app/private/docker \
    storage/app/public storage/app/public/editorial storage/framework storage/framework/cache storage/framework/cache/data \
    storage/framework/sessions storage/framework/views storage/logs database/runtime
gosu www-data php docker/bootstrap.php
exec "$@"
