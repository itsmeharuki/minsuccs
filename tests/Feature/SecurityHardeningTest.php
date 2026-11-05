<?php

namespace Tests\Feature;

use App\Http\Middleware\SecurityHeaders;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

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

    public function test_headers_cover_public_pages_private_pages_and_errors(): void
    {
        foreach (['/', '/login', '/missing-security-test-page'] as $path) {
            $response = $this->get($path);
            $response->assertHeader('X-Content-Type-Options', 'nosniff')
                ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
                ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
                ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
                ->assertHeader('Content-Security-Policy', "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'");
        }
        $this->get('/login')->assertHeader('Cache-Control', 'no-store, private')->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->actingAs(User::factory()->create(['role' => 'student', 'active' => true]))->get('/student/settings')->assertOk()->assertHeader('Cache-Control', 'no-store, private');
        $this->getJson('/super-admin/accounts')->assertForbidden()->assertHeader('Cache-Control', 'no-store, private')->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_cms_headers_preserve_same_origin_preview_and_private_caching(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'active' => true]);
        $this->actingAs($admin)->get('/cp/utilities/college-overview')->assertOk()
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')->assertHeader('Cache-Control', 'no-store, private');
        $this->getJson('/cp/users')->assertForbidden()->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_hsts_requires_https_and_production_and_existing_csp_is_retained(): void
    {
        $middleware = app(SecurityHeaders::class);
        $this->app['env'] = 'production';
        $secure = $middleware->apply(response('ok')->header('Content-Security-Policy', "default-src 'self'"), Request::create('https://example.test/'));
        $this->assertSame('max-age=31536000', $secure->headers->get('Strict-Transport-Security'));
        $this->assertSame("default-src 'self'", $secure->headers->get('Content-Security-Policy'));
        $this->assertFalse($middleware->apply(response('ok'), Request::create('http://example.test/'))->headers->has('Strict-Transport-Security'));
        $this->app['env'] = 'testing';
        $this->assertFalse($middleware->apply(response('ok'), Request::create('https://example.test/'))->headers->has('Strict-Transport-Security'));
    }

    public function test_login_binds_password_hash_to_session_immediately(): void
    {
        $user = User::factory()->create(['role' => 'student', 'active' => true, 'password' => 'SyntheticPassword123']);
        $this->post('/login', ['email' => $user->email, 'password' => 'SyntheticPassword123'])->assertRedirect('/student/dashboard');
        $this->assertSame(Auth::guard()->hashPasswordForCookie($user->password), session('password_hash_web'));
    }

    public function test_stale_sessions_are_rejected_after_password_change_for_every_role(): void
    {
        foreach (['student' => '/student/settings', 'super_admin' => '/super-admin/settings', 'society_treasurer' => '/fines/settings', 'homeroom_treasurer' => '/fines/settings', 'admin' => '/cp/utilities/account-security'] as $role => $path) {
            $user = User::factory()->create(['role' => $role, 'active' => true]);
            $this->actingAs($user)->get($path)->assertOk();
            $oldHash = session('password_hash_web');
            $user->forceFill(['password' => Hash::make('NewSyntheticPassword123')])->save();
            $this->withSession(['password_hash_web' => $oldHash])->get($path)->assertRedirect();
            $this->assertGuest();
        }
    }

    public function test_password_change_keeps_current_session_and_rotates_remember_token(): void
    {
        $user = User::factory()->create(['role' => 'student', 'active' => true, 'password' => 'SyntheticPassword123']);
        $this->actingAs($user)->get('/student/settings')->assertOk();
        $oldSession = session()->getId();
        $oldToken = $user->remember_token;
        $this->put('/account/password', ['current_password' => 'SyntheticPassword123', 'password' => 'NewSyntheticPassword123', 'password_confirmation' => 'NewSyntheticPassword123'])->assertSessionHasNoErrors()->assertRedirect();
        $this->assertNotSame($oldSession, session()->getId());
        $this->assertNotSame($oldToken, $user->fresh()->remember_token);
        $this->get('/student/settings')->assertOk();
        $this->assertAuthenticatedAs($user);
    }

    public function test_avatar_rejects_script_names_svg_and_excessive_dimensions_preserving_previous_image(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('avatars/previous.png', 'previous-image');
        $user = User::factory()->create(['role' => 'student', 'active' => true, 'avatar' => 'avatars/previous.png']);
        foreach ([UploadedFile::fake()->image('payload.php', 20, 20), UploadedFile::fake()->createWithContent('vector.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), UploadedFile::fake()->image('oversize.png', 2049, 10)] as $file) {
            $this->actingAs($user)->post('/student/profile/avatar', ['avatar' => $file])->assertSessionHasErrors('avatar');
            $this->assertSame('avatars/previous.png', $user->fresh()->avatar);
            Storage::disk('public')->assertExists('avatars/previous.png');
        }
        $this->assertCount(1, Storage::disk('public')->allFiles());
    }

    public function test_avatar_uses_byte_detected_extension_unique_names_and_replaces_old_file(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'student', 'active' => true]);
        $png = UploadedFile::fake()->image('real.png', 20, 20);
        // Real UploadedFile MIME detection must inspect bytes, not the fake's filename-based MIME override.
        $disguised = new UploadedFile($png->getRealPath(), 'pretend.jpg', 'image/jpeg', null, true);
        $this->actingAs($user)->post('/student/profile/avatar', ['avatar' => $disguised])->assertSessionHasNoErrors()->assertRedirect();
        $first = $user->fresh()->avatar;
        $this->assertSame('png', pathinfo($first, PATHINFO_EXTENSION));
        $this->assertTrue(Str::isUuid(pathinfo($first, PATHINFO_FILENAME)));
        $this->post('/student/profile/avatar', ['avatar' => UploadedFile::fake()->image('second.png', 20, 20)])->assertSessionHasNoErrors();
        $this->assertNotSame($first, $user->fresh()->avatar);
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($user->fresh()->avatar);
    }

    public function test_uploads_are_throttled(): void
    {
        $user = User::factory()->create(['role' => 'student', 'active' => true]);
        $this->actingAs($user);
        for ($attempt = 0; $attempt < 10; $attempt++) {
            $this->post('/student/profile/avatar')->assertSessionHasErrors('avatar');
        }
        $this->post('/student/profile/avatar')->assertTooManyRequests()->assertHeader('X-Content-Type-Options', 'nosniff');
    }
}
