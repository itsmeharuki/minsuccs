<?php

$path = dirname(__DIR__).'/storage/app/private/docker/staff-credentials.json';
if (! is_readable($path)) {
    fwrite(STDERR, "Bootstrap credentials unavailable. Run as www-data after successful initialization.\n");
    exit(1);
}
echo "Initial local credentials (password changes do not update this file):\n";
$credentials = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
foreach ($credentials as $role => $data) {
    echo $role.': '.$data['email'].' / '.$data['password'].PHP_EOL;
}
