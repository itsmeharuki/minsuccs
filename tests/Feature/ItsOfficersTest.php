<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Statamic\Facades\GlobalSet;
use Statamic\Http\Middleware\CP\HandleInertiaRequests;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class ItsOfficersTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        Artisan::call('ccs:initialize-website');
        // Keep assertions independent of local CMS edits copied into test storage.
        GlobalSet::findByHandle('its')->in('default')->data(json_decode(file_get_contents(resource_path('its-officers.json')), true, flags: JSON_THROW_ON_ERROR))->saveQuietly();
        $this->withHeaders(['X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/cp')) ?? '']);
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function admin(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]));
    }

    private function values(): array
    {
        return $this->get('/cp/globals/its', ['X-Inertia' => 'true'])->assertOk()->json('props.values');
    }

    public function test_ten_public_samples_include_valid_photos_and_only_public_fields(): void
    {
        $this->get('/its-officers')->assertInertia(fn (Assert $page) => $page->component('public/Officers')->has('site.officers.items', 10));
        config(['ccs_content.public_only' => true]);
        $this->get('/its-officers')->assertOk();
        config(['ccs_content.public_only' => false]);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('site.officers.items', 10)
            ->where('site.officers.sample', true)->where('site.officers.items.0.name', 'Sample Officer 01')
            ->where('site.officers.items.0.photo.url', '/storage/editorial/officers/sample-1.png')
            ->missing('site.officers.items.0.email')->missing('site.officers.items.0.student_id'));
        Storage::disk('editorial')->assertExists('officers/sample-1.png');
        $this->assertDatabaseCount('users', 0);
    }

    public function test_admin_can_edit_reorder_add_remove_and_hide_officers(): void
    {
        $this->admin();
        $values = $this->values();
        $values['officers'] = array_reverse(array_slice($values['officers'], 0, 2));
        $values['sample'] = false;
        $values['officers'][0]['name'] = 'Synthetic edited officer';
        $this->patchJson('/cp/globals/its/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('site.officers.items', 2)->where('site.officers.sample', false)->where('site.officers.items.0.name', 'Synthetic edited officer'));
        for ($i = 0; $i < 10; $i++) {
            $values['officers'][] = [...$values['officers'][0], 'name' => 'Synthetic additional '.$i];
        }
        $this->patchJson('/cp/globals/its/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('site.officers.items', 12));
        $values['enabled'] = false;
        $this->patchJson('/cp/globals/its/variables', $values)->assertSuccessful();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.officers.enabled', false)->has('site.officers.items', 0));
        $this->get('/its-officers')->assertNotFound();
        $values['enabled'] = true;
        $values['officers'] = [];
        $this->patchJson('/cp/globals/its/variables', $values)->assertSuccessful();
        Artisan::call('ccs:initialize-website');
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('site.officers.items', 0));
        $this->assertDatabaseHas('audit_logs', ['action' => 'website.settings_updated']);
    }

    public function test_validation_rejects_bad_photos_and_missing_fields(): void
    {
        $this->admin();
        $values = $this->values();
        $values['officers'][0]['photo'] = ['https://evil.test/picture.svg'];
        $this->patchJson('/cp/globals/its/variables', $values)->assertUnprocessable();
        $values['officers'][0]['photo'] = [];
        $values['officers'][0]['position'] = '';
        $this->patchJson('/cp/globals/its/variables', $values)->assertUnprocessable();
    }

    public function test_other_roles_cannot_change_the_officer_directory(): void
    {
        $this->get('/cp/globals/its')->assertRedirect('/login');
        foreach (['student', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role, 'active' => true]));
            $this->get('/cp/globals/its')->assertForbidden();
            $this->patchJson('/cp/globals/its/variables', [])->assertForbidden();
        }
    }

    public function test_unknown_class_details_can_remain_blank_in_the_cms(): void
    {
        $this->admin();
        $values = $this->values();
        $values['officers'][0]['year'] = '';
        $values['officers'][0]['section'] = '';
        $this->patchJson('/cp/globals/its/variables', $values)->assertSuccessful();
        $this->get('/its-officers')->assertInertia(fn (Assert $page) => $page
            ->where('site.officers.items.0.year', '')->where('site.officers.items.0.section', ''));
    }

    public function test_supplied_roster_import_is_explicit_backed_up_and_survives_initialization(): void
    {
        Storage::fake('local');
        $previous = GlobalSet::findByHandle('its')->in('default')->data()->all();
        $this->artisan('ccs:import-its-officers')->assertExitCode(1);
        $this->assertSame($previous, GlobalSet::findByHandle('its')->in('default')->data()->all());
        $this->artisan('ccs:import-its-officers', ['--replace' => true])->assertExitCode(0);
        $this->get('/its-officers')->assertInertia(fn (Assert $page) => $page
            ->has('site.officers.items', 22)->where('site.officers.sample', false)
            ->where('site.officers.items.0.name', 'Jay Mark Magbanua')
            ->where('site.officers.items.0.year', '')->where('site.officers.items.0.section', '')
            ->where('site.officers.items.0.photo.url', '/storage/editorial/officers/supplied/jay-mark-magbanua.webp')
            ->where('site.officers.items.12.year', 'Year 3')->where('site.officers.items.12.section', 'F1')
            ->where('site.officers.items.21.position', 'Adviser')
            ->missing('site.officers.items.0.source')->missing('site.officers.items.0.sourceIndex'));
        $backups = Storage::disk('local')->allFiles('its-imports');
        $this->assertCount(1, $backups);
        $this->assertSame($previous, json_decode(Storage::disk('local')->get($backups[0]), true));
        $variables = GlobalSet::findByHandle('its')->in('default');
        $rows = $variables->get('officers');
        $rows[0]['name'] = 'Owner edited name';
        $variables->set('officers', $rows)->set('enabled', false)->saveQuietly();
        Artisan::call('ccs:initialize-website');
        $this->assertSame('Owner edited name', GlobalSet::findByHandle('its')->in('default')->get('officers')[0]['name']);
        $this->assertFalse(GlobalSet::findByHandle('its')->in('default')->get('enabled'));
        $this->assertDatabaseCount('users', 0);
    }

    public function test_missing_global_and_untrusted_imported_rows_fail_safely(): void
    {
        $variables = GlobalSet::findByHandle('its')->in('default');
        $variables->set('officers', [['name' => '<b>Imported name</b>', 'position' => 'Officer', 'photo' => '../private.png'], ['name' => 'Incomplete'], 'invalid'])->saveQuietly();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('site.officers.items', 1)->where('site.officers.items.0.name', 'Imported name')->where('site.officers.items.0.photo', null));
        GlobalSet::findByHandle('its')->delete();
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.officers.enabled', false)->has('site.officers.items', 0));
        Artisan::call('ccs:initialize-website');
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('site.officers.items', 10));
    }
}
