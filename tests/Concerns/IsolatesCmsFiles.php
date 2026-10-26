<?php

namespace Tests\Concerns;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Statamic\Facades\Stache;

trait IsolatesCmsFiles
{
    private string $cmsPath;

    protected function initializeCmsFiles(): void
    {
        $this->cmsPath = storage_path('framework/testing/cms-'.Str::uuid());
        mkdir($this->cmsPath, 0777, true);
        foreach (glob(base_path('content/collections/*.yaml')) as $file) {
            copy($file, $this->cmsPath.'/'.basename($file));
        }
        foreach (['collections', 'entries'] as $store) {
            Stache::store($store)->directory($this->cmsPath);
        }
        Stache::clear();
    }

    protected function removeCmsFiles(): void
    {
        $path = isset($this->cmsPath) ? realpath($this->cmsPath) : false;
        $root = realpath(storage_path('framework/testing'));
        if ($path && $root && str_starts_with($path, $root.DIRECTORY_SEPARATOR)) {
            File::deleteDirectory($path);
        }
    }
}
