<?php

namespace Tests\Feature;

use App\Domain\Academics\ReleasedGrades;
use App\Domain\Academics\Student;
use App\Infrastructure\Content\Database\EditorialRecord;
use App\Models\User;
use App\Services\Administration\AdministrationQueries;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Statamic\Facades\Entry;
use Tests\TestCase;

class CcsFoundationTest extends TestCase
{
    use RefreshDatabase, \Tests\Concerns\IsolatesCmsFiles;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function user(string $role = 'student', bool $active = true): User
    {
        if ($role === 'admin' && ($existing = User::where('role', 'admin')->first())) {
            $existing->forceFill(['active' => $active])->save();

            return $existing;
        }

        return User::factory()->create(['role' => $role, 'active' => $active]);
    }

    public function test_role_dashboards_and_supported_console_pages_render(): void
    {
        $this->actingAs($this->user('admin'));
        foreach (['/admin/dashboard', '/admin/students', '/admin/audit-logs', '/admin/settings', '/admin/news', '/admin/news/create'] as $path) {
            $this->get($path)->assertRedirect('/cp');
        }
        foreach (['/cp/utilities/college-overview', '/cp/utilities/student-directory', '/cp/utilities/account-security', '/cp/collections/news', '/cp/collections/news/entries/create/default'] as $path) {
            $this->get($path)->assertOk();
        }
        $this->get('/login')->assertRedirect('/cp');
        $this->actingAs($this->user());
        foreach (['/student/dashboard', '/student/fines', '/student/profile', '/student/settings', '/student/events'] as $path) {
            $this->get($path)->assertOk();
        }
        $this->get('/login')->assertRedirect('/student/dashboard');
    }

    public function test_dashboard_banner_uses_only_the_authenticated_student_profile(): void
    {
        $owner = $this->user();
        Student::create(['user_id' => $owner->id, 'student_number' => 'SYN-OWN', 'program' => 'Synthetic Program', 'year_level' => 3, 'section' => 'A']);
        $other = Student::create(['user_id' => $this->user()->id, 'student_number' => 'SYN-OTHER', 'program' => 'Other Program', 'year_level' => 1, 'section' => 'B']);
        $this->actingAs($owner)->get('/student/dashboard?student_id='.$other->id)
            ->assertInertia(fn (Assert $page) => $page
                ->where('profile.student_number', 'SYN-OWN')
                ->where('profile.program', 'Synthetic Program')
                ->where('profile.year_level', 3)
                ->where('profile.section', 'A')
                ->has('profile', 4));
    }

    public function test_iso_release_dates_are_normalized_and_do_not_publish_early(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-10-19 12:00:00', 'Asia/Manila'));
        $this->actingAs($this->user('admin'));
        $response = $this->postJson('/cp/collections/announcements/entries/default', $this->payload(['published' => true, 'released_at' => '2026-10-19T05:00:00.000Z']));
        $response->assertSuccessful();
        $entry = Entry::query()->where('slug', 'verified-update')->first();
        $this->assertSame('2026-10-19 13:00:00', $entry->get('released_at'));
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->travel(61)->minutes();
        $this->get('/announcements/verified-update')->assertOk();
        $this->travelBack();
    }

    public function test_upcoming_events_exclude_past_and_unpublished_records(): void
    {
        $upcoming = $this->content(['kind' => 'events', 'starts_at' => now()->addDay()]);
        $this->content(['kind' => 'events', 'starts_at' => now()->subDays(2)]);
        $this->content(['kind' => 'events', 'starts_at' => now()->addDays(2), 'status' => 'draft']);
        $this->get('/')->assertInertia(fn (Assert $p) => $p->has('events.items', 1)->where('events.items.0.slug', $upcoming->slug));
        $this->get('/events')->assertInertia(fn (Assert $p) => $p->has('records.items', 2));
    }

    public function test_public_banner_shows_latest_public_announcement_and_next_event_across_public_pages(): void
    {
        $this->content(['published_at' => now()->subDays(2)]);
        $announcement = $this->content();
        $event = $this->content(['kind' => 'events', 'starts_at' => now()->addDay()]);
        $this->content(['kind' => 'events', 'starts_at' => now()->addDays(3)]);
        foreach (['/', '/about', '/announcements', '/announcements/'.$announcement->slug] as $path) {
            $this->get($path)->assertInertia(fn (Assert $p) => $p
                ->has('publicUpdates', 2)
                ->where('publicUpdates.0.kind', 'announcements')
                ->where('publicUpdates.0.title', $announcement->title)
                ->where('publicUpdates.0.url', '/announcements/'.$announcement->slug)
                ->where('publicUpdates.1.kind', 'events')
                ->where('publicUpdates.1.url', '/events/'.$event->slug));
        }
    }

    public function test_public_banner_hides_unreleased_private_and_past_content_and_supports_single_updates(): void
    {
        foreach (['announcements', 'events'] as $kind) {
            foreach ([['status' => 'draft'], ['published_at' => now()->addDay()], ['status' => 'archived'], ['audience' => 'students'], ['expires_at' => now()->subMinute()], ['published_at' => null]] as $attributes) {
                $this->content(['kind' => $kind, 'starts_at' => now()->addDay(), ...$attributes]);
            }
        }
        $this->content(['kind' => 'events', 'starts_at' => now()->subDays(2)]);
        $this->get('/about')->assertInertia(fn (Assert $p) => $p->has('publicUpdates', 0));
        $event = $this->content(['kind' => 'events', 'starts_at' => now()->addDay()]);
        $this->get('/about')->assertInertia(fn (Assert $p) => $p->has('publicUpdates', 1)->where('publicUpdates.0.url', '/events/'.$event->slug));
        $this->actingAs($this->user());
        $this->get('/about')->assertInertia(fn (Assert $p) => $p->has('publicUpdates', 1)->where('publicUpdates.0.kind', 'events'));
        $this->get('/student/dashboard')->assertInertia(fn (Assert $p) => $p->missing('publicUpdates'));
    }

    public function test_approved_account_can_be_provisioned_without_a_default_password(): void
    {
        $password = 'Aa9'.Str::random(25);
        $this->artisan('ccs:create-account')->expectsQuestion('Approved account name', 'Synthetic provisioned student')->expectsQuestion('Account email', 'provisioned@example.test')->expectsChoice('Role', 'student', ['student', 'admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'])->expectsQuestion('Institution-issued student number', 'SYNTHETIC-COMMAND')->expectsQuestion('Password (12+ characters, mixed case, and a number)', $password)->assertExitCode(0);
        $u = User::where('email', 'provisioned@example.test')->firstOrFail();
        $this->assertTrue(Hash::check($password, $u->password));
        $this->assertSame('student', $u->role);
        $this->assertDatabaseHas('students', ['user_id' => $u->id, 'student_number' => 'SYNTHETIC-COMMAND']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'account.provisioned.cli']);
    }

    private function content(array $attributes = []): EditorialRecord
    {
        $record = EditorialRecord::create([...['uuid' => (string) Str::uuid(), 'kind' => 'announcements', 'slug' => 'update-'.strtolower(Str::random(8)), 'title' => 'Approved update', 'summary' => 'A college update.', 'body' => 'Approved plain text.', 'audience' => 'public', 'status' => 'published', 'published_at' => now()->subHour(), 'updated_by' => $this->user('admin')->id], ...$attributes]);
        if (Artisan::call('ccs:import-statamic') !== 0) {
            $this->fail(Artisan::output());
        }

        return $record;
    }

    public function test_all_public_pages_and_campus_asset_are_available(): void
    {
        foreach (['/', '/about', '/programs', '/faculty', '/announcements', '/news', '/events', '/gallery', '/contact', '/privacy', '/accessibility', '/login'] as $path) {
            $this->get($path)->assertOk();
        }
        $this->assertFileExists(public_path('assets/images/campus-background.jpg'));
        $this->assertSame(hash_file('sha256', base_path('background.jpg')), hash_file('sha256', public_path('assets/images/campus-background.jpg')));
        $this->get('/cp')->assertRedirect('/login');
    }

    public function test_public_content_hides_drafts_schedules_archived_private_and_expired(): void
    {
        $allowed = $this->content();
        foreach ([['status' => 'draft'], ['published_at' => now()->addDay()], ['status' => 'archived'], ['audience' => 'students'], ['expires_at' => now()->subMinute()], ['published_at' => null]] as $attrs) {
            $this->content($attrs);
        }
        $this->get('/announcements')->assertInertia(fn (Assert $p) => $p->component('public/Listing')->has('records.items', 1)->where('records.items.0.slug', $allowed->slug));
    }

    public function test_hidden_content_cannot_be_read_by_direct_slug(): void
    {
        foreach ([['status' => 'draft'], ['audience' => 'students'], ['published_at' => now()->addDay()], ['expires_at' => now()->subDay()]] as $attrs) {
            $r = $this->content($attrs);
            $this->get('/announcements/'.$r->slug)->assertNotFound();
        }
    }

    public function test_student_can_read_targeted_announcements_but_not_drafts(): void
    {
        $r = $this->content(['audience' => 'students']);
        $this->content(['status' => 'draft']);
        $this->actingAs($this->user())->get('/student/announcements')->assertInertia(fn (Assert $p) => $p->has('records.items', 1));
        $this->get('/student/announcements/'.$r->slug)->assertOk();
    }

    public function test_anonymous_and_cross_role_access_is_rejected(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/login');
        $this->get('/student/grades')->assertRedirect('/login');
        $this->actingAs($this->user())->get('/admin/dashboard')->assertForbidden();
        $this->postJson('/cp/collections/announcements/entries/default', [])->assertForbidden();
        $this->actingAs($this->user('admin'))->get('/student/grades')->assertForbidden();
        $this->actingAs($this->user('student', false))->get('/student/dashboard')->assertForbidden();
    }

    private function payload(array $overrides = []): array
    {
        return [...['_blueprint' => 'announcements', 'title' => 'Verified update', 'slug' => 'verified-update', 'summary' => 'Approved summary', 'body' => '<b>Plain body</b>', 'published' => false, 'audience' => 'public', 'is_archived' => false, 'released_at' => null, 'expires_at' => null], ...$overrides];
    }

    public function test_admin_can_create_schedule_and_archive_content_with_audits(): void
    {
        $this->actingAs($this->user('admin'));
        $this->postJson('/cp/collections/announcements/entries/default', $this->payload())->assertSuccessful();
        $entry = Entry::query()->where('slug', 'verified-update')->first();
        $this->assertSame('Plain body', $entry->get('body'));
        $this->assertDatabaseHas('audit_logs', ['action' => 'content.saved']);
        $path = '/cp/collections/announcements/entries/'.$entry->id();
        $this->patchJson($path, $this->payload(['published' => true, 'released_at' => now()->addDay()->utc()->format('Y-m-d\TH:i:s.v\Z')]))->assertSuccessful();
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->patchJson($path, $this->payload(['published' => true, 'released_at' => now()->subMinute()->utc()->format('Y-m-d\TH:i:s.v\Z')]))->assertSuccessful();
        $this->get('/announcements/verified-update')->assertOk();
        $this->patchJson($path, $this->payload(['published' => true, 'is_archived' => true]))->assertSuccessful();
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->assertDatabaseCount('editorial_records', 0);
        $this->assertDatabaseCount('audit_logs', 8);
    }

    public function test_editorial_validation_enforces_slug_dates_audience_and_event_requirements(): void
    {
        $this->actingAs($this->user('admin'));
        $path = '/cp/collections/announcements/entries/default';
        $this->postJson($path, $this->payload(['slug' => '../../secret']))->assertUnprocessable();
        $this->postJson($path, $this->payload(['audience' => 'outsiders']))->assertUnprocessable();
        $this->postJson($path, $this->payload(['released_at' => '2026-01-02T04:00:00.000Z', 'expires_at' => '2026-01-01T04:00:00.000Z']))->assertUnprocessable()->assertJsonValidationErrors('expires_at');
        $this->postJson('/cp/collections/events/entries/default', $this->payload(['_blueprint' => 'events']))->assertUnprocessable();
        $this->postJson($path, $this->payload())->assertSuccessful();
        $this->postJson($path, $this->payload())->assertUnprocessable();
        $this->assertCount(1, Entry::all());
    }

    public function test_cms_rejects_empty_plain_text_and_invalid_event_end_times(): void
    {
        $this->actingAs($this->user('admin'));
        $this->postJson('/cp/collections/announcements/entries/default', $this->payload(['body' => '<b></b>', 'summary' => '<i></i>']))->assertUnprocessable()->assertJsonValidationErrors(['body', 'summary']);
        $this->postJson('/cp/collections/events/entries/default', $this->payload(['_blueprint' => 'events', 'starts_at' => '2026-10-27T04:00:00.000Z', 'ends_at' => '2026-10-26T04:00:00.000Z']))->assertUnprocessable()->assertJsonValidationErrors('ends_at');
        $this->assertCount(0, Entry::all());
    }

    public function test_wrong_collection_record_cannot_be_changed(): void
    {
        $r = $this->content();
        $this->actingAs($this->user('admin'))->get('/cp/collections/news/entries/'.$r->uuid)->assertNotFound();
        $this->patchJson('/cp/collections/news/entries/'.$r->uuid, $this->payload())->assertNotFound();
        $this->assertSame('announcements', Entry::find($r->uuid)->collectionHandle());
    }

    public function test_student_cannot_gain_cms_access_from_stored_super_flag(): void
    {
        $student = $this->user();
        $student->forceFill(['super' => true])->save();
        $this->actingAs($student)->get('/cp')->assertForbidden();
        $this->get('/cp/utilities/student-directory')->assertForbidden();
        $this->get('/cp/users')->assertForbidden();
        $this->assertNull(\Statamic\Facades\User::fromUser($student));
        $this->actingAs($this->user('admin', false))->get('/cp')->assertForbidden();
    }

    public function test_import_is_dry_run_safe_idempotent_and_preserves_cms_edits(): void
    {
        $record = $this->content();
        $entry = Entry::find($record->uuid);
        $entry->set('title', 'Edited in CMS')->saveQuietly();
        if (Artisan::call('ccs:import-statamic', ['--dry-run' => true]) !== 0) {
            $this->fail(Artisan::output());
        }
        if (Artisan::call('ccs:import-statamic') !== 0) {
            $this->fail(Artisan::output());
        }
        $this->assertSame('Edited in CMS', Entry::find($record->uuid)->get('title'));
        $record->update(['title' => 'Conflicting legacy edit']);
        $this->artisan('ccs:import-statamic')->assertExitCode(1);
        $this->assertSame('Edited in CMS', Entry::find($record->uuid)->get('title'));
    }

    public function test_native_publish_and_unpublish_controls_preserve_public_visibility(): void
    {
        $this->actingAs($this->user('admin'));
        $this->postJson('/cp/collections/announcements/entries/default', $this->payload())->assertSuccessful();
        $entry = Entry::query()->where('slug', 'verified-update')->first();
        $path = '/cp/collections/announcements/entries/'.$entry->id();
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->postJson($path.'/publish')->assertSuccessful()->assertJsonPath('saved', true);
        $this->get('/announcements/verified-update')->assertOk();
        $this->postJson($path.'/unpublish')->assertSuccessful()->assertJsonPath('saved', true);
        $this->get('/announcements/verified-update')->assertNotFound();
    }

    public function test_cms_password_settings_require_current_password_and_record_stays_in_mysql(): void
    {
        $user = $this->user('admin');
        $this->actingAs($user)->put('/cp/utilities/account-security/password', ['current_password' => 'wrong', 'password' => 'weak', 'password_confirmation' => 'weak'])->assertSessionHasErrors(['current_password', 'password']);
        $this->get('/cp/utilities/student-directory')->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->assertDatabaseCount('users', 1);
        $this->assertCount(0, Entry::all());
        $newPassword = 'Aa9'.Str::random(25);
        $this->from('/cp/utilities/account-security')->put('/cp/utilities/account-security/password', ['current_password' => 'password', 'password' => $newPassword, 'password_confirmation' => $newPassword])->assertRedirect('/cp/utilities/account-security');
        $this->assertTrue(Hash::check($newPassword, $user->fresh()->password));
        $this->get('/cp/utilities/account-security')->assertOk();
    }

    public function test_every_editorial_collection_can_be_managed_in_native_cms(): void
    {
        $this->actingAs($this->user('admin'));
        foreach (config('ccs_content.kinds') as $kind) {
            $this->get('/cp/collections/'.$kind.'/entries')->assertOk();
            $this->postJson('/cp/collections/'.$kind.'/entries/default', $this->payload(['_blueprint' => $kind, 'slug' => 'synthetic-'.$kind, 'starts_at' => $kind === 'events' ? now()->addDay()->utc()->format('Y-m-d\TH:i:s.v\Z') : null]))->assertSuccessful();
        }
        $this->assertCount(count(config('ccs_content.kinds')), Entry::all());
        $this->assertDatabaseCount('editorial_records', 0);
    }

    public function test_old_admin_writes_are_removed_and_inertia_apps_force_full_navigation(): void
    {
        $this->actingAs($this->user('admin'))->post('/admin/news', $this->payload())->assertStatus(405);
        $this->get('/cp/utilities/college-overview', ['X-Inertia' => 'true', 'X-Inertia-Version' => 'ccs-public:old'])->assertStatus(409)->assertHeader('X-Inertia-Location');
    }

    public function test_every_collection_supports_edit_publish_archive_restore_and_delete(): void
    {
        $this->actingAs($this->user('admin'));
        foreach (config('ccs_content.kinds') as $kind) {
            $slug = $kind === 'pages' ? 'about' : 'qa-'.$kind;
            $data = $this->payload(['_blueprint' => $kind, 'slug' => $slug, 'starts_at' => $kind === 'events' ? now()->addDay()->utc()->format('Y-m-d\TH:i:s.v\Z') : null]);
            $base = '/cp/collections/'.$kind.'/entries';
            $this->postJson($base.'/default', $data)->assertSuccessful();
            $entry = Entry::query()->where('collection', $kind)->where('slug', $slug)->first();
            $path = $base.'/'.$entry->id();
            $this->get($path)->assertOk();
            $this->patchJson($path, [...$data, 'title' => 'Edited '.$kind])->assertSuccessful();
            $this->postJson($path.'/publish')->assertJsonPath('saved', true);
            $url = $kind === 'pages' ? '/about' : '/'.$kind.'/'.$slug;
            $this->get($url)->assertInertia(fn (Assert $p) => $p->where('record.title', 'Edited '.$kind));
            $this->patchJson($path, [...$data, 'title' => 'Edited '.$kind, 'published' => true, 'is_archived' => true])->assertSuccessful();
            if ($kind === 'pages') {
                $this->get($url)->assertInertia(fn (Assert $p) => $p->where('record', null));
            } else {
                $this->get($url)->assertNotFound();
            }
            $this->patchJson($path, [...$data, 'title' => 'Edited '.$kind, 'published' => true, 'is_archived' => false])->assertSuccessful();
            $this->get($url)->assertInertia(fn (Assert $p) => $p->where('record.title', 'Edited '.$kind));
            $this->postJson($base.'/actions', ['action' => 'delete', 'selections' => [$entry->id()], 'context' => ['collection' => $kind], 'values' => []])->assertSuccessful()->assertJsonPath('success', true);
            $this->assertNull(Entry::find($entry->id()));
        }
        $this->assertDatabaseHas('audit_logs', ['action' => 'content.deleted']);
        $this->assertDatabaseCount('editorial_records', 0);
    }

    public function test_cms_release_and_expiry_boundaries_are_enforced_to_the_second(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-10-26 10:00:00', 'Asia/Manila'));
        $this->actingAs($this->user('admin'))->postJson('/cp/collections/announcements/entries/default', $this->payload(['published' => true, 'released_at' => '2026-10-26T02:00:01.000Z', 'expires_at' => '2026-10-26T02:00:03.000Z']))->assertSuccessful();
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->travel(1)->seconds();
        $this->get('/announcements/verified-update')->assertOk();
        $this->travel(2)->seconds();
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->travelBack();
    }

    public function test_cms_student_only_and_both_audiences_reach_only_the_correct_readers(): void
    {
        $admin = $this->user('admin');
        foreach (['students', 'both'] as $audience) {
            $this->actingAs($admin)->postJson('/cp/collections/announcements/entries/default', $this->payload(['slug' => 'for-'.$audience, 'audience' => $audience, 'published' => true]))->assertSuccessful();
        }
        $this->get('/announcements')->assertInertia(fn (Assert $p) => $p->has('records.items', 1)->where('records.items.0.slug', 'for-both'));
        $this->get('/announcements/for-students')->assertNotFound();
        $this->actingAs($this->user())->get('/student/announcements')->assertInertia(fn (Assert $p) => $p->has('records.items', 2));
        $this->get('/student/announcements/for-students')->assertOk();
    }

    public function test_cms_read_surfaces_render_and_utilities_are_private_and_read_only(): void
    {
        $this->actingAs($this->user('admin'));
        foreach (['/cp/collections', '/cp/preferences/edit', '/cp/utilities/licensing'] as $path) {
            $response = $this->get($path);
            $this->assertSame(200, $response->status(), $path.' -> '.$response->headers->get('Location'));
        }
        foreach (['/cp/assets', '/cp/globals', '/cp/navigation', '/cp/taxonomies', '/cp/fields/blueprints', '/cp/fields/fieldsets', '/cp/forms', '/cp/utilities'] as $path) {
            $this->get($path)->assertRedirect('/cp/utilities/college-overview');
        }
        foreach (['college-overview', 'student-directory', 'account-security'] as $tool) {
            $response = $this->get('/cp/utilities/'.$tool)->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow');
            $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
            $this->delete('/cp/utilities/'.$tool)->assertStatus(405);
        }
    }

    public function test_cms_rejects_all_student_writes_without_changing_content(): void
    {
        $this->actingAs($this->user('admin'))->postJson('/cp/collections/announcements/entries/default', $this->payload())->assertSuccessful();
        $entry = Entry::query()->where('slug', 'verified-update')->first();
        foreach ([$this->user(), $this->user('admin', false)] as $user) {
            $this->actingAs($user);
            $this->postJson('/cp/collections/announcements/entries/default', $this->payload(['slug' => 'blocked']))->assertForbidden();
            $this->patchJson('/cp/collections/announcements/entries/'.$entry->id(), $this->payload(['title' => 'Unauthorized']))->assertForbidden();
            foreach (['publish', 'unpublish'] as $action) {
                $this->postJson('/cp/collections/announcements/entries/'.$entry->id().'/'.$action)->assertForbidden();
            }
            $this->postJson('/cp/collections/announcements/entries/actions', ['action' => 'delete', 'selections' => [$entry->id()], 'values' => []])->assertForbidden();
        }
        $this->assertSame('Verified update', Entry::find($entry->id())->get('title'));
        $this->assertFalse(Entry::find($entry->id())->published());
    }

    public function test_cms_directory_search_pagination_and_audit_order_use_mysql_records(): void
    {
        $this->actingAs($this->user('admin'));
        for ($i = 0; $i < 22; $i++) {
            Student::create(['user_id' => $this->user()->id, 'student_number' => 'QA-'.str_pad((string) $i, 3, '0', STR_PAD_LEFT)]);
        }
        $service = app(AdministrationQueries::class);
        $all = $service->students(Request::create('/cp/utilities/student-directory'))['students'];
        $this->assertSame(22, $all->total());
        $this->assertCount(20, $all->items());
        $filtered = $service->students(Request::create('/cp/utilities/student-directory?q=QA-021'))['students'];
        $this->assertSame(1, $filtered->total());
        $this->assertSame('QA-021', $filtered->first()->student_number);
        $this->get('/cp/utilities/student-directory?page=2')->assertOk();
        $this->get('/cp/utilities/student-directory?q='.str_repeat('x', 121))->assertSessionHasErrors('q');
        for ($i = 0; $i < 27; $i++) {
            DB::table('audit_logs')->insert(['actor_id' => auth()->id(), 'action' => 'qa.event.'.$i, 'subject_type' => 'qa', 'created_at' => now()]);
        }
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        $audits = $service->audits(Request::create('/super-admin/audit-log'))['audits'];
        $this->assertSame(27, $audits->total());
        $this->assertCount(25, $audits->items());
        $this->assertSame('qa.event.26', $audits->first()->action);
        $this->get('/super-admin/audit-log?page=2')->assertOk();
        $this->assertCount(0, Entry::all());
    }

    public function test_cms_import_dry_run_writes_nothing_and_slug_conflicts_abort_entire_batch(): void
    {
        $admin = $this->user('admin');
        $data = ['uuid' => (string) Str::uuid(), 'kind' => 'news', 'slug' => 'import-qa', 'title' => 'Import QA', 'summary' => 'Summary', 'body' => 'Body', 'audience' => 'public', 'status' => 'published', 'published_at' => now()->subMinute(), 'updated_by' => $admin->id];
        $row = EditorialRecord::create($data);
        $this->artisan('ccs:import-statamic', ['--dry-run' => true])->assertExitCode(0);
        $this->assertNull(Entry::find($row->uuid));
        $this->actingAs($admin)->postJson('/cp/collections/news/entries/default', $this->payload(['_blueprint' => 'news', 'slug' => 'import-qa']))->assertSuccessful();
        $second = EditorialRecord::create([...$data, 'uuid' => (string) Str::uuid(), 'slug' => 'second-import']);
        $this->artisan('ccs:import-statamic')->assertExitCode(1);
        $this->assertNull(Entry::find($second->uuid));
        $this->assertCount(1, Entry::all());
    }

    public function test_public_content_pagination_and_search_do_not_leak_hidden_entries(): void
    {
        $admin = $this->user('admin');
        $this->actingAs($admin);
        for ($i = 0; $i < 12; $i++) {
            $this->postJson('/cp/collections/news/entries/default', $this->payload(['_blueprint' => 'news', 'slug' => 'qa-news-'.$i, 'published' => true, 'title' => 'QA News '.$i]))->assertSuccessful();
        }
        $this->get('/news?page=1')->assertInertia(fn (Assert $p) => $p->has('records.items', 9)->where('records.total', 12)->where('records.lastPage', 2));
        $this->get('/news?page=2')->assertInertia(fn (Assert $p) => $p->has('records.items', 3));
        $this->get('/news?q=QA%20News%2011')->assertInertia(fn (Assert $p) => $p->has('records.items', 1));
        $this->get('/news?page=0')->assertSessionHasErrors('page');
    }

    private function grade(User $user, string $value, string $status = 'published', bool $future = false): void
    {
        $student = Student::firstOrCreate(['user_id' => $user->id], ['student_number' => 'SYNTHETIC-'.$user->id]);
        $term = DB::table('academic_terms')->value('id') ?? DB::table('academic_terms')->insertGetId(['academic_year' => 'Synthetic AY', 'name' => 'Synthetic term']);
        $subject = DB::table('subjects')->insertGetId(['code' => 'SYN-'.Str::random(8), 'title' => 'Synthetic subject']);
        $offering = DB::table('subject_offerings')->insertGetId(['subject_id' => $subject, 'academic_term_id' => $term, 'section' => 'Test']);
        $enrollment = DB::table('enrollments')->insertGetId(['student_id' => $student->id, 'subject_offering_id' => $offering]);
        DB::table('grades')->insert(['enrollment_id' => $enrollment, 'value' => $value, 'status' => $status, 'published_at' => $status === 'draft' ? null : ($future ? now()->addDay() : now()->subDay()), 'updated_by' => $this->user('admin')->id]);
    }

    public function test_grades_are_own_released_only_and_cannot_be_changed_or_guessed(): void
    {
        $a = $this->user();
        $b = $this->user();
        $this->grade($a, 'OWN-RELEASED');
        $this->grade($a, 'OWN-DRAFT', 'draft');
        $this->grade($a, 'OWN-FUTURE', future: true);
        $this->grade($b, 'OTHER-STUDENT');
        $response = $this->actingAs($a)->get('/student/grades?student_id='.$b->id);
        $response->assertNotFound();
        $grades = app(ReleasedGrades::class)->forStudent($a);
        $this->assertCount(1, $grades['data']);
        $this->assertSame('OWN-RELEASED', $grades['data'][0]->value);
        $this->assertSame(4, DB::table('grades')->count());
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $response->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->get('/student/grades/1')->assertNotFound();
        $this->post('/student/grades', ['value' => 'changed'])->assertStatus(405);
    }

    public function test_student_profile_is_scoped_to_authenticated_identity(): void
    {
        $a = $this->user();
        $b = $this->user();
        Student::create(['user_id' => $a->id, 'student_number' => 'OWN-ID']);
        Student::create(['user_id' => $b->id, 'student_number' => 'PRIVATE-ID']);
        $this->actingAs($a)->get('/student/profile?student_id='.$b->id)->assertInertia(fn (Assert $p) => $p->where('profile.student_number', 'OWN-ID'));
    }

    public function test_student_can_upload_and_delete_optimized_profile_picture(): void
    {
        Storage::fake('public');
        $student = $this->user('student');
        Student::create(['user_id' => $student->id, 'student_number' => 'STU-1001']);

        $file = UploadedFile::fake()->image('avatar.webp', 400, 400);

        $this->actingAs($student)
            ->post('/student/profile/avatar', ['avatar' => $file])
            ->assertRedirect()
            ->assertSessionHas('success');

        $student->refresh();
        $this->assertNotNull($student->avatar);
        Storage::disk('public')->assertExists($student->avatar);

        // Can delete avatar
        $this->actingAs($student)
            ->delete('/student/profile/avatar')
            ->assertRedirect()
            ->assertSessionHas('success');

        $student->refresh();
        $this->assertNull($student->avatar);
    }

    public function test_profile_avatar_rejects_non_image_files(): void
    {
        Storage::fake('public');
        $student = $this->user('student');

        $invalidFile = UploadedFile::fake()->create('document.pdf', 100);

        $this->actingAs($student)
            ->post('/student/profile/avatar', ['avatar' => $invalidFile])
            ->assertSessionHasErrors('avatar');
    }

    public function test_private_history_is_encrypted_and_logout_clears_the_history_key(): void
    {
        $this->actingAs($this->user())->get('/student/fines')->assertViewHas('page', fn (array $page) => $page['encryptHistory'] === true);
        $this->post('/logout')->assertRedirect('/');
        $this->get('/')->assertViewHas('page', fn (array $page) => $page['clearHistory'] === true);
    }

    public function test_login_redirects_by_role_and_logout_invalidates_authentication(): void
    {
        $u = $this->user('admin');
        $password = Str::random(25);
        $u->password = Hash::make($password);
        $u->save();
        $this->post('/login', ['email' => $u->email, 'password' => $password])->assertRedirect('/cp');
        $this->assertAuthenticatedAs($u);
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
        $this->get('/admin/dashboard')->assertRedirect('/login');
    }

    public function test_inactive_login_is_generic_and_account_throttle_applies(): void
    {
        $u = $this->user('student', false);
        for ($i = 0; $i < 6; $i++) {
            $this->post('/login', ['email' => $u->email, 'password' => 'invalid'])->assertSessionHasErrors('email');
        }$this->assertGuest();
    }

    public function test_password_change_requires_current_password_and_strength(): void
    {
        $u = $this->user();
        $this->actingAs($u)->put('/account/password', ['current_password' => 'wrong', 'password' => 'weak', 'password_confirmation' => 'weak'])->assertSessionHasErrors(['current_password', 'password']);
    }

    public function test_content_search_is_scoped_and_paginated(): void
    {
        $this->content(['title' => 'Unique approved title']);
        $this->content(['title' => 'Unique private title', 'audience' => 'students']);
        $this->get('/announcements?q=Unique')->assertInertia(fn (Assert $p) => $p->has('records.items', 1)->where('records.total', 1));
        $this->get('/news?q='.str_repeat('x', 121))->assertSessionHasErrors('q');
    }

    public function test_student_search_filters_published_content_across_dashboard_and_lists(): void
    {
        $this->content(['title' => 'Needle published notice', 'audience' => 'students']);
        $this->content(['title' => 'Needle hidden notice', 'status' => 'draft']);
        $this->content(['title' => 'Unrelated notice']);
        $this->content(['kind' => 'events', 'title' => 'Needle event', 'starts_at' => now()->addDay()]);
        $this->actingAs($this->user());
        $this->get('/student/dashboard?q=Needle')->assertInertia(fn (Assert $p) => $p->where('search', 'Needle')->has('announcements.items', 1)->has('events.items', 1)->missing('grades'));
        $this->get('/student/announcements?q=Needle')->assertInertia(fn (Assert $p) => $p->has('records.items', 1)->where('records.items.0.title', 'Needle published notice'));
        $this->get('/student/events?q=missing')->assertInertia(fn (Assert $p) => $p->has('records.items', 0));
        foreach (['dashboard', 'announcements', 'events', 'fines'] as $page) {
            $this->get('/student/'.$page.'?q='.str_repeat('x', 121))->assertSessionHasErrors('q');
        }
        $this->get('/student/events?page=0')->assertSessionHasErrors('page');
    }

    public function test_cms_pages_configure_home_about_programs_faculty_and_news_introductions(): void
    {
        $this->actingAs($this->user('admin'));
        foreach (['about', 'programs', 'faculty', 'news'] as $slug) {
            $this->postJson('/cp/collections/pages/entries/default', $this->payload([
                '_blueprint' => 'pages', 'slug' => $slug, 'title' => 'CMS '.$slug,
                'summary' => 'CMS summary '.$slug, 'body' => 'CMS body '.$slug, 'published' => true,
            ]))->assertSuccessful();
        }
        $this->get('/')->assertInertia(fn (Assert $p) => $p
            ->where('about.title', 'CMS about')->where('about.summary', 'CMS summary about')
            ->where('sectionPages.programs.title', 'CMS programs')->where('sectionPages.news.title', 'CMS news'));
        $this->get('/about')->assertInertia(fn (Assert $p) => $p->where('record.body', 'CMS body about'));
        foreach (['programs', 'faculty', 'news'] as $slug) {
            $this->get('/'.$slug)->assertInertia(fn (Assert $p) => $p->where('introPage.title', 'CMS '.$slug)->where('introPage.summary', 'CMS summary '.$slug)->where('introPage.body', 'CMS body '.$slug));
        }
    }

    public function test_home_and_listing_introductions_do_not_leak_unpublished_cms_pages(): void
    {
        $this->actingAs($this->user('admin'));
        $this->postJson('/cp/collections/pages/entries/default', $this->payload(['_blueprint' => 'pages', 'slug' => 'about', 'published' => false]))->assertSuccessful();
        $this->postJson('/cp/collections/pages/entries/default', $this->payload(['_blueprint' => 'pages', 'slug' => 'news', 'published' => true, 'released_at' => now()->addDay()->utc()->format('Y-m-d\TH:i:s.v\Z')]))->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $p) => $p->where('about', null)->where('sectionPages.news', null));
        $this->get('/news')->assertInertia(fn (Assert $p) => $p->where('introPage', null));
    }
}
