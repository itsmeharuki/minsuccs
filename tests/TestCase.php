<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        $app = parent::createApplication();
        $driver = config('database.default');
        $database = (string) config('database.connections.'.$driver.'.database');
        $safe = $driver === 'sqlite' && $database === ':memory:';
        $safe = $safe || ($driver === 'mysql' && ($database === 'ccs_ci' || preg_match('/\Aminsuccs_testing_cms_[a-f0-9]{12}\z/', $database)));
        if (! $app->environment('testing') || ! $safe) {
            throw new \RuntimeException('Feature tests require the isolated in-memory SQLite database or a dedicated CI/generated MySQL test database. Application databases must never be refreshed.');
        }

        return $app;
    }
}
