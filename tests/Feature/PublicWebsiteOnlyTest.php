<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PublicWebsiteOnlyTest extends TestCase
{
    public function test_public_pages_work_without_a_database_and_portal_requests_are_stopped(): void
    {
        $this->withoutVite();
        config(['ccs_content.public_only' => true, 'session.driver' => 'array']);
        DB::purge();
        config(['database.connections.sqlite.database' => '/nonexistent/ccs-no-database.sqlite']);

        foreach (['/', '/about', '/programs', '/faculty', '/announcements', '/news', '/events', '/gallery', '/contact', '/research-extension'] as $path) {
            $this->get($path)->assertOk();
        }
        foreach (['/login', '/register', '/cp', '/student/dashboard', '/super-admin', '/fines', '/!/auth/login'] as $path) {
            $this->get($path)->assertStatus(503)->assertSee('The student portal is being prepared.');
            $this->post($path)->assertStatus(503);
        }
        $this->get('/login', ['X-Inertia' => 'true'])->assertStatus(409)->assertHeader('X-Inertia-Location', url('/login'));
    }

    public function test_normal_portal_routes_remain_available_when_public_only_mode_is_off(): void
    {
        $this->withoutVite();
        config(['ccs_content.public_only' => false]);
        $this->get('/login')->assertOk();
        $this->get('/register')->assertOk();
    }
}
