<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Statamic\Facades\Entry;
use Statamic\Http\Middleware\CP\HandleInertiaRequests;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class CmsWorkspaceTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]));
        $this->withHeaders(['X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/cp')) ?? '']);
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    public function test_navigation_links_target_only_supported_pages_and_not_entry_json_endpoints(): void
    {
        $response = $this->get('/cp/utilities/college-overview', ['X-Inertia' => 'true'])->assertOk();
        $sections = collect($response->json('props._statamic.nav'));
        $items = $sections->flatMap(fn ($section) => $section['items']);
        $this->assertCount(16, $items);
        $this->assertEqualsCanonicalizing(['Overview', 'About & pages', 'Programs', 'Faculty', 'Announcements', 'News', 'Events', 'Gallery', 'Research & Extension', 'Website settings', 'ITS officers', 'Student approvals', 'Student directory', 'Student fines', 'Account settings', 'App & notifications'], $items->pluck('display')->all());
        $this->assertContains(url('/notifications'), $items->pluck('url')->all());
        foreach (array_keys(config('ccs_cms.collections')) as $handle) {
            $this->assertContains(cp_route('collections.show', $handle), $items->pluck('url')->all());
            $this->get(cp_route('collections.show', $handle), ['X-Inertia' => 'true'])->assertOk()->assertJsonPath('component', fn ($value) => in_array($value, ['collections/Show', 'collections/Empty'], true));
        }
        $this->assertStringNotContainsString('/entries', implode(' ', $items->pluck('url')->all()));
    }

    public function test_unused_config_links_return_to_overview_including_inertia_requests_and_cannot_write(): void
    {
        foreach (['/cp/utilities', '/cp/dashboard', '/cp/preferences/nav', '/cp/preferences/nav/default/edit', '/cp/fields/blueprints', '/cp/collections/news/edit', '/cp/collections/create', '/cp/utilities/phpinfo', '/cp/utilities/cache', '/cp/utilities/email', '/cp/updater', '/cp/sites'] as $path) {
            $this->get($path)->assertRedirect('/cp/utilities/college-overview');
            $this->get($path, ['X-Inertia' => 'true'])->assertStatus(409)->assertHeader('X-Inertia-Location', url('/cp/utilities/college-overview'));
        }
        $this->patchJson('/cp/collections/news', [])->assertForbidden();
        $this->postJson('/cp/utilities/cache/clear-all', [])->assertForbidden();
        $this->postJson('/cp/forms', [])->assertForbidden();
        $this->get('/cp/utilities/licensing')->assertOk();
        $this->get('/cp/fields/blueprints/collections/news/news')->assertRedirect('/cp/utilities/college-overview');
    }

    public function test_overview_shows_draft_count_and_edit_links_without_financial_summary_or_developer_copy(): void
    {
        Entry::make()->id('synthetic-workspace-entry')->collection('news')->slug('workspace-draft')->published(false)->data(['title' => 'Synthetic workspace draft', 'summary' => 'Synthetic summary', 'body' => 'Synthetic body'])->save();
        $response = $this->get('/cp/utilities/college-overview', ['X-Inertia' => 'true'])->assertOk();
        $html = $response->json('props.html');
        $this->assertStringContainsString('Synthetic workspace draft', $html);
        $this->assertStringContainsString('Content drafts', $html);
        $this->assertStringContainsString(cp_route('collections.show', 'news'), $html);
        $this->assertStringNotContainsString('Unpaid fines', $html);
        $this->assertStringNotContainsString('Grade entry', $html);
        $this->assertStringNotContainsString('No content yet.', $html);
    }

    public function test_empty_collections_keep_entry_creation_but_do_not_offer_blocked_configuration(): void
    {
        foreach (array_keys(config('ccs_cms.collections')) as $handle) {
            $response = $this->get(cp_route('collections.show', $handle), ['X-Inertia' => 'true'])->assertOk()
                ->assertJsonPath('component', 'collections/Empty')
                ->assertJsonPath('props.canCreate', true)
                ->assertJsonPath('props.canEdit', false)
                ->assertJsonPath('props.canEditBlueprints', false);
            $createUrl = $response->json('props.createEntryUrl');
            $this->get($createUrl, ['X-Inertia' => 'true'])->assertOk()
                ->assertJsonPath('component', 'entries/Create')
                ->assertJsonPath('props.canEditBlueprint', false);
            $this->get($createUrl)->assertOk()->assertViewHas('page', fn ($page) => $page['props']['canEditBlueprint'] === false);
            $entry = Entry::make()->id('workspace-'.$handle)->collection($handle)->slug('workspace-'.$handle)->published(false)
                ->data(['title' => 'Synthetic '.$handle, 'summary' => 'Synthetic summary', 'body' => 'Synthetic body']);
            $entry->saveQuietly();
            $this->get(cp_route('collections.show', $handle), ['X-Inertia' => 'true'])->assertOk()
                ->assertJsonPath('component', 'collections/Show')
                ->assertJsonPath('props.canEdit', false)
                ->assertJsonPath('props.canEditBlueprints', false)
                ->assertJsonPath('props.actions', []);
            $this->get($entry->editUrl(), ['X-Inertia' => 'true'])->assertOk()->assertJsonPath('props.canEditBlueprint', false);
        }
    }
}
