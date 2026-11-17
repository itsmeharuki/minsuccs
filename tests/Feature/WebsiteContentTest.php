<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Statamic\Facades\Entry;
use Statamic\Facades\GlobalSet;
use Statamic\Http\Middleware\CP\HandleInertiaRequests;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class WebsiteContentTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        $this->assertSame(0, Artisan::call('ccs:initialize-website'));
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]));
        $this->withHeaders(['X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/cp')) ?? '']);
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function upload(string $name = 'faculty.png'): string
    {
        return $this->post('/cp/assets', ['container' => 'ccs_media', 'folder' => '/', 'file' => UploadedFile::fake()->image($name, 400, 500)], ['Accept' => 'application/json'])->assertSuccessful()->json('data.id');
    }

    private function payload(string $kind, array $extra = []): array
    {
        return [...['_blueprint' => $kind, 'title' => 'Synthetic '.$kind, 'slug' => 'synthetic-'.$kind, 'summary' => 'Approved synthetic summary', 'body' => 'Synthetic content', 'published' => true, 'audience' => 'public', 'is_archived' => false, 'starts_at' => $kind === 'events' ? now()->addDay()->utc()->format('Y-m-d\TH:i:s.v\Z') : null], ...$extra];
    }

    public function test_faculty_upload_metadata_and_profile_reach_the_public_reader(): void
    {
        $id = $this->upload();
        $this->patchJson('/cp/assets/'.base64_encode($id), ['alt' => 'Synthetic faculty portrait', 'caption' => 'Approved portrait'])->assertSuccessful();
        $this->postJson('/cp/collections/faculty/entries/default', $this->payload('faculty', ['image' => [$id], 'image_alt' => 'Entry-specific faculty portrait', 'position' => 'Synthetic department role']))->assertSuccessful();
        $this->get('/faculty')->assertInertia(fn (Assert $page) => $page->where('records.items.0.image.alt', 'Entry-specific faculty portrait')->where('records.items.0.image.url', '/storage/editorial/faculty.png')->where('records.items.0.position', 'Synthetic department role'));
        $this->get('/faculty/synthetic-faculty')->assertInertia(fn (Assert $page) => $page->where('record.image.caption', 'Approved portrait'));
        Storage::disk('editorial')->assertExists('faculty.png');
        $this->assertDatabaseHas('audit_logs', ['action' => 'media.uploaded']);
        $this->getJson('/cp/assets/browse/folders/ccs_media')->assertSuccessful();
        $this->postJson('/cp/assets-fieldtype', ['assets' => [$id]])->assertSuccessful();
    }

    public function test_complete_faculty_hierarchy_fits_one_page_while_drafts_remain_hidden(): void
    {
        foreach (range(1, 12) as $index) {
            Entry::make()->id((string) Str::uuid())->collection('faculty')->slug('synthetic-faculty-'.$index)
                ->published($index <= 11)->data(['title' => 'Synthetic faculty '.$index, 'summary' => 'Synthetic faculty summary', 'body' => 'Synthetic faculty biography', 'audience' => 'public', 'is_archived' => false, 'released_at' => now()->subDay()->toDateTimeString()])->save();
        }
        $this->get('/faculty')->assertInertia(fn (Assert $page) => $page
            ->has('records.items', 11)->where('records.total', 11)->where('records.lastPage', 1));
        $this->get('/faculty/synthetic-faculty-12')->assertNotFound();
    }

    public function test_reinitializing_website_preserves_live_faculty_officers_and_uploaded_photos(): void
    {
        $asset = $this->upload('reviewed-owner-portrait.png');
        $this->postJson('/cp/collections/faculty/entries/default', $this->payload('faculty', ['image' => [$asset], 'position' => 'Program Chair']))->assertSuccessful();
        $faculty = Entry::query()->where('collection', 'faculty')->where('slug', 'synthetic-faculty')->first();
        $site = GlobalSet::findByHandle('site')->in('default');
        $site->set('campus_image', 'reviewed-owner-portrait.png')->set('dean_message', 'Reviewed owner message')->saveQuietly();
        $its = GlobalSet::findByHandle('its')->in('default');
        $officers = $its->get('officers');
        $officers[0]['name'] = 'Synthetic reviewed officer';
        $officers[0]['photo'] = 'reviewed-owner-portrait.png';
        $its->set('officers', $officers)->saveQuietly();

        $disk = Storage::disk('editorial');
        $ownerImage = $disk->get('reviewed-owner-portrait.png');
        // An existing file at a bundled image path also belongs to the owner.
        $disk->put('identity/ccs-campus-aerial.png', $ownerImage);
        $protected = [$site->path(), $its->path(), $faculty->path()];
        $hashes = array_map(fn ($path) => hash_file('sha256', $path), $protected);
        $counts = Entry::query()->where('collection', 'faculty')->count();
        foreach (['.website-initialized', '.research-extension-initialized'] as $marker) {
            $path = config('ccs_content.collections_path').'/'.$marker;
            if (is_file($path)) {
                unlink($path);
            }
        }

        foreach (range(1, 2) as $attempt) {
            $this->assertSame(0, Artisan::call('ccs:initialize-website'));
            $this->assertSame($hashes, array_map(fn ($path) => hash_file('sha256', $path), $protected));
            $this->assertSame($ownerImage, $disk->get('reviewed-owner-portrait.png'));
            $this->assertSame($ownerImage, $disk->get('identity/ccs-campus-aerial.png'));
            $this->assertSame($counts, Entry::query()->where('collection', 'faculty')->count());
        }
        $this->get('/faculty/synthetic-faculty')->assertInertia(fn (Assert $page) => $page
            ->where('record.position', 'Program Chair')->where('record.image.url', '/storage/editorial/reviewed-owner-portrait.png'));
    }

    public function test_covers_gallery_and_event_end_times_are_mapped_and_drafts_stay_hidden(): void
    {
        $first = $this->upload('first.png');
        $second = $this->upload('second.png');
        foreach (['news', 'programs', 'announcements', 'events', 'gallery'] as $kind) {
            $this->postJson('/cp/collections/'.$kind.'/entries/default', $this->payload($kind, ['image' => [$first], 'images' => $kind === 'gallery' ? [$first, $second] : [], 'ends_at' => $kind === 'events' ? now()->addDays(2)->utc()->format('Y-m-d\TH:i:s.v\Z') : null]))->assertSuccessful();
            $this->get('/'.$kind.'/synthetic-'.$kind)->assertInertia(fn (Assert $page) => $page->where('record.image.url', '/storage/editorial/first.png'));
        }
        $this->get('/gallery/synthetic-gallery')->assertInertia(fn (Assert $page) => $page->has('record.images', 2)->where('record.images.1.url', '/storage/editorial/second.png'));
        $this->get('/events/synthetic-events')->assertInertia(fn (Assert $page) => $page->where('record.endsAt', fn ($date) => is_string($date) && $date !== ''));
        $this->postJson('/cp/collections/faculty/entries/default', $this->payload('faculty', ['published' => false, 'image' => [$first]]))->assertSuccessful();
        $this->get('/faculty')->assertInertia(fn (Assert $page) => $page->has('records.items', 0));
        $this->get('/faculty/synthetic-faculty')->assertNotFound();
    }

    public function test_uploads_reject_unsupported_files_dimensions_and_size(): void
    {
        foreach ([UploadedFile::fake()->create('unsafe.svg', 1, 'image/svg+xml'), UploadedFile::fake()->create('unsafe.php', 1, 'text/plain'), UploadedFile::fake()->image('wide.png', 6001, 1), UploadedFile::fake()->image('large.png')->size(5121)] as $file) {
            $this->post('/cp/assets', ['container' => 'ccs_media', 'folder' => '/', 'file' => $file], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('file');
        }
        $this->post('/cp/assets', ['container' => 'other', 'file' => UploadedFile::fake()->image('image.png')], ['Accept' => 'application/json'])->assertForbidden();
        $this->postJson('/cp/assets-fieldtype', ['assets' => ['private::student.png']])->assertForbidden();
        $this->getJson('/cp/assets/browse/folders/private')->assertNotFound();
        $this->get('/cp/thumbnails/'.base64_encode('private::student.png'))->assertForbidden();
    }

    public function test_website_settings_publish_dean_branding_navigation_and_contact_without_frontend_constants(): void
    {
        $response = $this->get('/cp/globals/site', ['X-Inertia' => 'true'])->assertOk()->assertJsonPath('props.canConfigure', false)->assertJsonPath('props.canEditBlueprint', false);
        $values = $response->json('props.values');
        $values['hero_title'] = 'Synthetic homepage title';
        $values['hero_description'] = 'Synthetic search description';
        $values['statistics_enabled'] = true;
        $values['statistics'] = [['label' => 'Synthetic people', 'value' => 12345], ['label' => 'Synthetic years', 'value' => 7]];
        $values['hero_image'] = [$this->upload('homepage.png')];
        $values['dean_enabled'] = true;
        $values['dean_name'] = 'Synthetic dean';
        $values['dean_message'] = "First approved paragraph.\n\nSecond approved paragraph.";
        $values['contact_email'] = 'contact@example.test';
        $values['footer_description'] = 'Synthetic footer';
        $values['navigation'] = [['label' => 'Synthetic news link', 'url' => '/news']];
        $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful()->assertJsonPath('saved', true);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.title', 'Synthetic homepage title')->where('site.dean.name', 'Synthetic dean')->where('site.dean.enabled', true)->where('site.navigation.main.0.label', 'Synthetic news link')->where('site.footer.description', 'Synthetic footer')->where('site.branding.departmentLogo.url', '/storage/editorial/identity/ccs-logo.webp'));
        $this->get('/')->assertSee('content="Synthetic search description"', false)->assertSee('rel="icon" href="/storage/editorial/identity/ccs-logo.webp"', false);
        $this->get('/contact')->assertInertia(fn (Assert $page) => $page->where('site.contact.email', 'contact@example.test'));
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.statistics.items.0.label', 'Synthetic people')->where('site.statistics.items.0.value', 12345)->where('site.statistics.items.1.label', 'Synthetic years')->where('site.statistics.items.1.value', 7));
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.photo.url', '/storage/editorial/homepage.png'));
        $this->assertDatabaseHas('audit_logs', ['action' => 'website.settings_updated']);
        $values['dean_message'] = '';
        $this->patchJson('/cp/globals/site/variables', $values)->assertUnprocessable();
        $values['dean_message'] = 'Approved message';
        $values['primary_url'] = 'javascript:alert(1)';
        $this->patchJson('/cp/globals/site/variables', $values)->assertUnprocessable();
        $values['primary_url'] = '/programs';
        $values['dean_enabled'] = false;
        $values['hero_image'] = [];
        $values['statistics_enabled'] = false;
        $values['dean_message'] = 'Unpublished message draft';
        $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.dean.enabled', false)->where('site.dean.message', '')->where('site.dean.photo', null)->has('site.statistics.items', 0));
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.photo', null));
    }

    public function test_other_roles_cannot_upload_or_change_website_settings_and_setup_preserves_edits(): void
    {
        $about = Entry::query()->where('collection', 'pages')->where('slug', 'about')->first();
        $about->set('body', 'Owner edited copy')->published(false)->saveQuietly();
        $this->assertSame(0, Artisan::call('ccs:initialize-website'));
        $this->assertSame('Owner edited copy', Entry::find($about->id())->get('body'));
        $this->assertFalse(Entry::find($about->id())->published());
        foreach (['student', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role, 'active' => true]));
            $this->post('/cp/assets', ['container' => 'ccs_media', 'file' => UploadedFile::fake()->image('blocked.png')], ['Accept' => 'application/json'])->assertForbidden();
            $this->get('/cp/globals/site')->assertForbidden();
            $this->patchJson('/cp/globals/site/variables', [])->assertForbidden();
        }
    }

    public function test_existing_cms_settings_without_video_values_expose_a_dedicated_video_tab(): void
    {
        $variables = GlobalSet::findByHandle('site')->in('default');
        $variables->data($variables->data()->except(['featured_video_url', 'featured_video_title'])->all())->saveQuietly();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video', null));
        $response = $this->get('/cp/globals/site', ['X-Inertia' => 'true'])->assertOk();
        $blueprint = json_encode($response->json('props.blueprint'), JSON_THROW_ON_ERROR);
        $this->assertStringContainsString('CCS video', $blueprint);
        $this->assertStringContainsString('CCS Facebook video link', $blueprint);
        $values = $response->json('props.values');
        $values['featured_video_url'] = 'https://www.facebook.com/reel/909640301869455';
        $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video.url', 'https://www.facebook.com/reel/909640301869455/'));
    }

    public function test_video_thumbnail_can_be_saved_replaced_and_cleared_with_safe_asset_validation(): void
    {
        $values = $this->get('/cp/globals/site', ['X-Inertia' => 'true'])->assertOk()->json('props.values');
        $values['featured_video_url'] = 'https://www.facebook.com/reel/909640301869455/';
        foreach (['video-preview.png', 'replacement-preview.png'] as $name) {
            $values['featured_video_thumbnail'] = [$this->upload($name)];
            $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
            $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video.thumbnail.url', '/storage/editorial/'.$name));
        }
        $values['featured_video_thumbnail'] = ['ccs_media::missing.png'];
        $this->patchJson('/cp/globals/site/variables', $values)->assertUnprocessable();
        $values['featured_video_thumbnail'] = [];
        $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
        $campusThumbnail = '/storage/editorial/'.GlobalSet::findByHandle('site')->in('default')->get('campus_image');
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video.thumbnail.url', $campusThumbnail));
        GlobalSet::findByHandle('site')->in('default')->set('featured_video_thumbnail', '../private.png')->saveQuietly();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video.thumbnail.url', $campusThumbnail));
    }

    public function test_admin_can_replace_or_hide_the_featured_video_with_safe_muted_autoplay_props(): void
    {
        $values = $this->get('/cp/globals/site', ['X-Inertia' => 'true'])->assertOk()->json('props.values');
        $values['featured_video_url'] = 'https://www.facebook.com/reel/909640301869455?mibextid=tracking';
        $values['featured_video_title'] = 'Featured college video';
        $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.home.video.url', 'https://www.facebook.com/reel/909640301869455/')
            ->where('site.home.video.title', 'Featured college video')
            ->where('site.home.video.embedUrl', function ($url) {
                parse_str(parse_url($url, PHP_URL_QUERY), $query);

                return parse_url($url, PHP_URL_HOST) === 'www.facebook.com' && $query['autoplay'] === 'true' && $query['mute'] === '1' && $query['show_text'] === 'false' && ! str_contains($url, 'tracking');
            }));
        foreach (['https://www.facebook.com/watch/?v=123456789', 'https://m.facebook.com/college/videos/123456789/'] as $url) {
            $values['featured_video_url'] = $url;
            $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
            $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video.url', 'https://www.facebook.com/watch/?v=123456789'));
        }
        foreach (['javascript:alert(1)', 'https://example.com/video.mp4', 'https://www.facebook.com.evil.test/reel/123', 'https://www.facebook.com@evil.test/reel/123', 'https://person@www.facebook.com/reel/123', 'https://www.facebook.com:444/reel/123', 'https://www.facebook.com/college/posts/123', 'https://www.facebook.com/watch/?v[]=123'] as $url) {
            $values['featured_video_url'] = $url;
            $this->patchJson('/cp/globals/site/variables', $values)->assertUnprocessable()->assertJsonValidationErrors('featured_video_url');
        }
        $values['featured_video_url'] = '';
        $this->patchJson('/cp/globals/site/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video', null));
        $this->assertDatabaseHas('audit_logs', ['action' => 'website.settings_updated']);
        // Imported or directly modified CMS files must fail closed too.
        GlobalSet::findByHandle('site')->in('default')->set('featured_video_url', 'https://evil.test/video')->saveQuietly();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.home.video', null));
    }
}
