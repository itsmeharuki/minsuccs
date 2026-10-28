<?php

namespace App\Console\Commands;

use App\Support\DatabaseReadiness;
use Illuminate\Console\Command;
use Throwable;

class CheckApplicationDatabase extends Command
{
    protected $signature = 'ccs:check';

    protected $description = 'Check pending migrations and required module tables/columns without changing data';

    public function handle(DatabaseReadiness $readiness): int
    {
        try {
            $issues = $readiness->issues();
        } catch (Throwable) {
            $this->error('Database connection/schema inspection failed. Check the configured connection and private application logs.');

            return self::FAILURE;
        }
        if ($issues) {
            foreach ($issues as $issue) {
                $this->error($issue);
            }
            $this->warn('Run php artisan migrate, then php artisan ccs:check. Do not use migrate:fresh on an existing installation.');

            return self::FAILURE;
        }
        $this->info('Database schema ready: no pending migrations or missing required module tables/columns.');

        return self::SUCCESS;
    }
}
