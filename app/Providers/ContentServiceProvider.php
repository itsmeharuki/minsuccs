<?php

namespace App\Providers;

use App\Domain\Content\Contracts\AnnouncementReader;
use App\Domain\Content\Contracts\EventReader;
use App\Domain\Content\Contracts\MediaUrlResolver;
use App\Domain\Content\Contracts\NewsReader;
use App\Domain\Content\Contracts\PageReader;
use App\Domain\Content\Contracts\SiteContentReader;
use App\Infrastructure\Content\Database\DatabaseContentReader;
use App\Infrastructure\Content\Statamic\StatamicContentReader;
use App\Infrastructure\Content\Statamic\StatamicSiteContentReader;
use Illuminate\Support\ServiceProvider;

class ContentServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(SiteContentReader::class, StatamicSiteContentReader::class);
        foreach ([PageReader::class, AnnouncementReader::class, NewsReader::class, EventReader::class, MediaUrlResolver::class] as $contract) {
            $this->app->bind($contract, fn ($app) => $app->make(config('ccs_content.driver') === 'database' ? DatabaseContentReader::class : StatamicContentReader::class));
        }
    }
}
