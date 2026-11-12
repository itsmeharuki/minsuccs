<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Statamic\Facades\Entry;
use Statamic\Facades\GlobalSet;
use Statamic\Http\Middleware\CP\HandleInertiaRequests;
use Symfony\Component\Yaml\Yaml;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class ResearchExtensionTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        Artisan::call('ccs:initialize-website');
        $this->withHeaders(['X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/cp')) ?? '']);
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function payload(array $extra = []): array
    {
        return [...['_blueprint' => 'research-extension', 'title' => 'Synthetic research activity', 'slug' => 'synthetic-research', 'summary' => 'Synthetic summary', 'body' => 'Synthetic report', 'activity_type' => 'research', 'audience' => 'public', 'is_archived' => false, 'published' => true], ...$extra];
    }

    public function test_supplied_sample_is_public_searchable_and_has_no_invented_activity_date(): void
    {
        $this->get('/research-extension')->assertInertia(fn (Assert $page) => $page
            ->component('public/ResearchExtension')->has('records.items', 1)
            ->where('introPage.title', 'Research & Extension')
            ->where('records.items.0.title', 'PROJECT KUL-AI')
            ->where('records.items.0.activityType', 'extension')
            ->where('records.items.0.startsAt', null)->where('records.items.0.venue', null)
            ->where('records.items.0.image.url', '/storage/editorial/research-extension/project-kul-ai.webp')
            ->where('site.navigation.main', fn ($links) => collect($links)->contains('url', '/research-extension')));
        $this->get('/research-extension/project-kul-ai')->assertInertia(fn (Assert $page) => $page
            ->component('public/Detail')->where('record.summary', 'Knowledge and Understanding of AI Tools and Their Uses.')
            ->missing('record.student_id')->missing('record.email'));
        $this->get('/research-extension?q=KUL-AI')->assertInertia(fn (Assert $page) => $page->has('records.items', 1));
        $this->get('/research-extension?q=no-match')->assertInertia(fn (Assert $page) => $page->has('records.items', 0));
        Storage::disk('editorial')->assertExists('research-extension/project-kul-ai.webp');
        config(['ccs_content.public_only' => true]);
        $this->get('/research-extension')->assertOk();
        $this->get('/research-extension/project-kul-ai')->assertOk();
        $this->assertDatabaseCount('users', 0);
    }

    public function test_admin_can_create_edit_hide_and_delete_an_activity_with_photos(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]));
        $data = $this->payload(['image' => ['ccs_media::research-extension/project-kul-ai.webp'], 'starts_at' => '2026-10-20', 'venue' => 'Synthetic venue']);
        $base = '/cp/collections/research-extension/entries';
        $this->postJson($base.'/default', $data)->assertSuccessful();
        $entry = Entry::query()->where('collection', 'research-extension')->where('slug', 'synthetic-research')->first();
        $this->get('/research-extension/synthetic-research')->assertInertia(fn (Assert $page) => $page
            ->where('record.activityType', 'research')->where('record.venue', 'Synthetic venue')
            ->where('record.startsAt', fn ($date) => str_starts_with($date, '2026-10-20')));
        $path = $base.'/'.$entry->id();
        $this->patchJson($path, [...$data, 'title' => 'Edited activity', 'activity_type' => 'extension'])->assertSuccessful();
        $this->get('/research-extension/synthetic-research')->assertInertia(fn (Assert $page) => $page->where('record.title', 'Edited activity')->where('record.activityType', 'extension'));
        foreach ([['published' => false], ['is_archived' => true], ['released_at' => now()->addDay()->utc()->format('Y-m-d\TH:i:s.v\Z')]] as $hidden) {
            $this->patchJson($path, [...$data, ...$hidden])->assertSuccessful();
            $this->get('/research-extension/synthetic-research')->assertNotFound();
            $this->get('/research-extension?q=Synthetic')->assertInertia(fn (Assert $page) => $page->has('records.items', 0));
        }
        $this->postJson($base.'/actions', ['action' => 'delete', 'selections' => [$entry->id()], 'context' => ['collection' => 'research-extension'], 'values' => []])->assertSuccessful();
        $this->get('/research-extension/synthetic-research')->assertNotFound();
        $this->assertDatabaseHas('audit_logs', ['action' => 'content.saved']);
    }

    public function test_only_cms_admin_can_manage_the_new_collection(): void
    {
        $base = '/cp/collections/research-extension';
        $this->get($base)->assertRedirect('/login');
        foreach (['student', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role, 'active' => true]));
            $this->get($base)->assertForbidden();
            $this->postJson($base.'/entries/default', $this->payload())->assertForbidden();
        }
    }

    public function test_activity_validation_and_seed_preservation(): void
    {
        $sample = Entry::query()->where('collection', 'research-extension')->first();
        $sample->set('title', 'Owner edited sample')->published(false)->saveQuietly();
        $site = GlobalSet::findByHandle('site')->in('default');
        $site->set('navigation', [])->saveQuietly();
        Artisan::call('ccs:initialize-website');
        $this->assertSame('Owner edited sample', Entry::find($sample->id())->get('title'));
        $this->assertFalse(Entry::find($sample->id())->published());
        $this->assertSame([], GlobalSet::findByHandle('site')->in('default')->get('navigation'));
        $sample->delete();
        Artisan::call('ccs:initialize-website');
        $this->get('/research-extension')->assertInertia(fn (Assert $page) => $page->has('records.items', 0));
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]));
        $this->postJson('/cp/collections/research-extension/entries/default', $this->payload(['activity_type' => 'invalid']))->assertUnprocessable();
        $this->postJson('/cp/collections/research-extension/entries/default', $this->payload(['summary' => '']))->assertUnprocessable();
    }

    public function test_setup_preserves_settings_edited_on_disk_after_caching(): void
    {
        $site = GlobalSet::findByHandle('site')->in('default');
        $data = $site->data()->all();
        $data['hero_title'] = 'Owner direct-file edit';
        $data['navigation'] = [['label' => 'Owner link', 'url' => '/about']];
        file_put_contents($site->path(), json_encode($data, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR));
        unlink(rtrim(config('ccs_content.collections_path'), '/\\').'/.research-extension-initialized');
        $this->assertSame(0, Artisan::call('ccs:initialize-website'));
        $actual = Yaml::parseFile($site->path());
        $this->assertSame('Owner direct-file edit', $actual['hero_title']);
        $this->assertSame('Owner link', $actual['navigation'][0]['label']);
        $this->assertTrue(collect($actual['navigation'])->contains('url', '/research-extension'));
    }
}
