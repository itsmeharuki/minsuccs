<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->environment('local') && getenv('VITE_HOT_FILE')) {
            \Illuminate\Support\Facades\Vite::useHotFile(getenv('VITE_HOT_FILE'));
        }
    }
}
