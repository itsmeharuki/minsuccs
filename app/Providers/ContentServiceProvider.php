<?php

namespace App\Providers;

use App\Domain\Content\Contracts\AnnouncementReader;
use App\Domain\Content\Contracts\EventReader;
use App\Domain\Content\Contracts\MediaUrlResolver;
use App\Domain\Content\Contracts\NewsReader;
use App\Domain\Content\Contracts\PageReader;
use App\Infrastructure\Content\Database\DatabaseContentReader;
use Illuminate\Support\ServiceProvider;

class ContentServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        foreach ([PageReader::class, AnnouncementReader::class, NewsReader::class, EventReader::class, MediaUrlResolver::class] as $contract) {
            $this->app->bind($contract, DatabaseContentReader::class);
        }
    }
}
