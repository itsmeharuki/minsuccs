<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Infrastructure\Content\Database\EditorialRecord;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CcsFoundationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function user(string $role = 'student', bool $active = true): User
    {
        return User::factory()->create(['role' => $role, 'active' => $active]);
    }

    public function test_role_dashboards_and_supported_console_pages_render(): void
    {
        $this->actingAs($this->user('admin'));
        foreach (['/admin/dashboard', '/admin/students', '/admin/audit-logs', '/admin/settings', '/admin/news', '/admin/news/create'] as $path) {
            $this->get($path)->assertOk();
        }
        $this->get('/login')->assertRedirect('/admin/dashboard');
        $this->actingAs($this->user());
        foreach (['/student/dashboard', '/student/grades', '/student/profile', '/student/settings', '/student/events'] as $path) {
            $this->get($path)->assertOk();
        }
        $this->get('/login')->assertRedirect('/student/dashboard');
    }

    public function test_iso_release_dates_are_normalized_and_do_not_publish_early(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-10-19 12:00:00', 'Asia/Manila'));
        $this->actingAs($this->user('admin'))->post('/admin/announcements', ['title' => 'Scheduled test', 'slug' => 'timezone-test', 'summary' => 'Synthetic summary', 'body' => 'Synthetic body', 'status' => 'published', 'audience' => 'public', 'published_at' => '2026-10-19T05:00:00Z'])->assertRedirect();
        $this->assertDatabaseHas('editorial_records', ['slug' => 'timezone-test', 'published_at' => '2026-10-19 13:00:00']);
        $this->get('/announcements/timezone-test')->assertNotFound();
        $this->travel(61)->minutes();
        $this->get('/announcements/timezone-test')->assertOk();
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

    public function test_approved_account_can_be_provisioned_without_a_default_password(): void
    {
        $password = 'Aa9'.Str::random(25);
        $this->artisan('ccs:create-account')->expectsQuestion('Approved account name', 'Synthetic provisioned student')->expectsQuestion('Account email', 'provisioned@example.test')->expectsChoice('Role', 'student', ['student', 'admin'])->expectsQuestion('Institution-issued student number', 'SYNTHETIC-COMMAND')->expectsQuestion('Password (12+ characters, mixed case, and a number)', $password)->assertExitCode(0);
        $u = User::where('email', 'provisioned@example.test')->firstOrFail();
        $this->assertTrue(Hash::check($password, $u->password));
        $this->assertSame('student', $u->role);
        $this->assertDatabaseHas('students', ['user_id' => $u->id, 'student_number' => 'SYNTHETIC-COMMAND']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'account.provisioned.cli']);
    }

    private function content(array $attributes = []): EditorialRecord
    {
        return EditorialRecord::create([...['uuid' => (string) Str::uuid(), 'kind' => 'announcements', 'slug' => 'update-'.Str::random(8), 'title' => 'Approved update', 'summary' => 'A college update.', 'body' => 'Approved plain text.', 'audience' => 'public', 'status' => 'published', 'published_at' => now()->subHour(), 'updated_by' => $this->user('admin')->id], ...$attributes]);
    }

    public function test_all_public_pages_and_campus_asset_are_available(): void
    {
        foreach (['/', '/about', '/programs', '/faculty', '/announcements', '/news', '/events', '/gallery', '/contact', '/privacy', '/accessibility', '/login'] as $path) {
            $this->get($path)->assertOk();
        }
        $this->assertFileExists(public_path('assets/images/campus-background.jpg'));
        $this->assertSame(hash_file('sha256', base_path('background.jpg')), hash_file('sha256', public_path('assets/images/campus-background.jpg')));
        $this->get('/cp')->assertNotFound();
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
        $this->post('/admin/announcements', [])->assertForbidden();
        $this->actingAs($this->user('admin'))->get('/student/grades')->assertForbidden();
        $this->actingAs($this->user('student', false))->get('/student/dashboard')->assertForbidden();
    }

    public function test_admin_can_create_schedule_and_archive_content_with_audits(): void
    {
        $this->actingAs($this->user('admin'));
        $data = ['title' => 'Verified update', 'slug' => 'verified-update', 'summary' => 'Approved summary', 'body' => '<b>Plain body</b>', 'status' => 'draft', 'audience' => 'public'];
        $this->post('/admin/announcements', $data)->assertRedirect('/admin/announcements');
        $record = EditorialRecord::firstOrFail();
        $this->assertSame('Plain body', $record->body);
        $this->assertDatabaseCount('audit_logs', 1);
        $this->put('/admin/announcements/'.$record->id, [...$data, 'status' => 'published', 'published_at' => now()->addDay()->toIso8601String()])->assertRedirect('/admin/announcements');
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->put('/admin/announcements/'.$record->id, [...$data, 'status' => 'published', 'published_at' => now()->subMinute()->toIso8601String()])->assertRedirect();
        $this->get('/announcements/verified-update')->assertOk();
        $this->put('/admin/announcements/'.$record->id, [...$data, 'status' => 'archived'])->assertRedirect();
        $this->get('/announcements/verified-update')->assertNotFound();
        $this->assertDatabaseCount('audit_logs', 4);
    }

    public function test_editorial_validation_enforces_slug_dates_audience_and_event_requirements(): void
    {
        $this->actingAs($this->user('admin'));
        $data = ['title' => 'Title', 'slug' => 'some-slug', 'summary' => 'Summary', 'body' => 'Body', 'status' => 'published', 'audience' => 'public'];
        $this->post('/admin/news', $data)->assertSessionHasErrors('published_at');
        $this->post('/admin/news', [...$data, 'status' => 'draft', 'audience' => 'students'])->assertSessionHasErrors('audience');
        $this->post('/admin/events', [...$data, 'status' => 'draft'])->assertSessionHasErrors('starts_at');
        $this->post('/admin/news', [...$data, 'status' => 'draft', 'slug' => '../../secret'])->assertSessionHasErrors('slug');
        $this->post('/admin/news', [...$data, 'status' => 'draft'])->assertRedirect();
        $this->post('/admin/news', [...$data, 'status' => 'draft'])->assertSessionHasErrors('slug');
        $this->assertDatabaseCount('editorial_records', 1);
    }

    public function test_wrong_collection_record_cannot_be_changed(): void
    {
        $r = $this->content();
        $this->actingAs($this->user('admin'))->get('/admin/news/'.$r->id.'/edit')->assertNotFound();
        $this->put('/admin/news/'.$r->id, ['title' => 'Wrong', 'slug' => 'wrong', 'summary' => 'Summary', 'body' => 'Body', 'status' => 'draft', 'audience' => 'public'])->assertNotFound();
        $this->assertSame('announcements', $r->fresh()->kind);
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
        $response->assertOk()->assertInertia(fn (Assert $p) => $p->has('grades.data', 1)->where('grades.data.0.value', 'OWN-RELEASED'));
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
        $this->actingAs($this->user())->get('/student/grades')->assertViewHas('page', fn (array $page) => $page['encryptHistory'] === true);
        $this->post('/logout')->assertRedirect('/');
        $this->get('/')->assertViewHas('page', fn (array $page) => $page['clearHistory'] === true);
    }

    public function test_login_redirects_by_role_and_logout_invalidates_authentication(): void
    {
        $u = $this->user('admin');
        $password = Str::random(25);
        $u->password = Hash::make($password);
        $u->save();
        $this->post('/login', ['email' => $u->email, 'password' => $password])->assertRedirect('/admin/dashboard');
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
}
