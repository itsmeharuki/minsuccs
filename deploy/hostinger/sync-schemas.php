<?php

// Three-way checks retain server CMS edits and reject conflicting code changes.
[$script, $release, $shared, $mode] = $argv + [null, null, null, null];
if (! in_array($mode, ['check', 'apply'], true) || ! is_dir($release) || ! is_dir($shared)) {
    exit(1);
}
$baselinePath = $shared.'/schema-baseline.json';
$baseline = is_file($baselinePath) ? json_decode(file_get_contents($baselinePath), true, flags: JSON_THROW_ON_ERROR) : [];
$next = [];
$writes = [];
$sources = [];
foreach (['blueprints', 'fieldsets', 'users', 'forms'] as $directory) {
    $sources['resources/'.$directory] = $release.'/resources/'.$directory;
}
// deploy.sh moves packaged content aside before linking the shared CMS tree.
// Only collection definitions are schema; nested entries remain owner content.
$sources['content/collections'] = (is_dir($release.'/.content-seed') ? $release.'/.content-seed' : $release.'/content').'/collections';
foreach ($sources as $prefix => $source) {
    if (! is_dir($source)) {
        continue;
    }
    $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($source, FilesystemIterator::SKIP_DOTS));
    foreach ($files as $file) {
        if (! $file->isFile() || $file->isLink()) {
            continue;
        }
        if ($prefix === 'content/collections' && ($file->getPath() !== $source || $file->getExtension() !== 'yaml')) {
            continue;
        }
        $relative = $prefix.'/'.substr($file->getPathname(), strlen($source) + 1);
        $destination = $shared.'/'.$relative;
        $codeHash = hash_file('sha256', $file->getPathname());
        $liveHash = is_file($destination) ? hash_file('sha256', $destination) : null;
        if ($liveHash !== null && $liveHash !== $codeHash && ($baseline[$relative] ?? null) !== $liveHash && ($baseline[$relative] ?? null) !== $codeHash) {
            fwrite(STDERR, "CMS schema conflict: {$relative}. Merge the server edit before deploying.\n");
            exit(1);
        }
        $next[$relative] = $codeHash;
        if ($liveHash === null || ($liveHash !== $codeHash && ($baseline[$relative] ?? null) === $liveHash)) {
            $writes[] = [$file->getPathname(), $destination];
        }
    }
}
if ($mode === 'apply') {
    foreach ($writes as [$source, $destination]) {
        if (! is_dir(dirname($destination))) {
            mkdir(dirname($destination), 0750, true);
        }
        if (! copy($source, $destination)) {
            throw new RuntimeException('Failed to copy schema.');
        }
    }
    file_put_contents($baselinePath, json_encode($next, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR)."\n", LOCK_EX);
}
echo "CMS schema {$mode} passed.\n";
