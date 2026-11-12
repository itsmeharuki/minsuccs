<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Statamic\Facades\AssetContainer;
use Statamic\Facades\Entry;
use Statamic\Facades\GlobalSet;

class InitializeWebsite extends Command
{
    protected $signature = 'ccs:initialize-website';

    protected $description = 'Move supplied identity images and existing public page copy into the CMS without overwriting edits';

    public function handle(): int
    {
        foreach (['ccs-logo' => 'ccs-logo-512', 'school-seal' => 'school-seal-512', 'campus' => 'campus-1920', 'dean' => 'dean-800', 'ccs-models' => 'ccs-models-800'] as $name => $source) {
            $path = 'identity/'.$name.'.webp';
            if (! Storage::disk('editorial')->exists($path)) {
                Storage::disk('editorial')->put($path, file_get_contents(public_path('assets/images/optimized/'.$source.'.webp')));
            }
            AssetContainer::find('ccs_media')->contents()->add($path)->save();
        }
        $marker = rtrim(config('ccs_content.collections_path'), '/\\').'/.website-initialized';
        foreach (glob(resource_path('officers/*.png')) as $source) {
            $path = 'officers/'.basename($source);
            if (! Storage::disk('editorial')->exists($path)) {
                Storage::disk('editorial')->put($path, file_get_contents($source));
            }
            AssetContainer::find('ccs_media')->contents()->add($path)->save();
        }
        foreach (glob(resource_path('officers/supplied/*.webp')) as $source) {
            $path = 'officers/supplied/'.basename($source);
            if (! Storage::disk('editorial')->exists($path)) {
                Storage::disk('editorial')->put($path, file_get_contents($source));
            }
            AssetContainer::find('ccs_media')->contents()->add($path)->save();
        }
        if (! GlobalSet::findByHandle('its')) {
            // Existing installations keep shared content when code is deployed.
            // Seed this new directory once; never overwrite edits or an empty list.
            $global = GlobalSet::make('its')->title('ITS officers');
            $global->makeLocalization('default')->data(json_decode(file_get_contents(resource_path('its-officers.json')), true, flags: JSON_THROW_ON_ERROR))->save();
            $global->save();
        }
        if (! is_file($marker)) {
            $defaults = json_decode(file_get_contents(resource_path('content-defaults.json')), true, flags: JSON_THROW_ON_ERROR);
            foreach ($defaults as $slug => $data) {
                // A draft with this slug is still owner content; never replace it.
                if (Entry::query()->where('collection', 'pages')->where('slug', $slug)->first()) {
                    continue;
                }
                Entry::make()->id((string) Str::uuid())->collection('pages')->slug($slug)->published(true)
                    ->data([...$data, 'audience' => 'public', 'is_archived' => false, 'released_at' => now()->format('Y-m-d H:i:s')])->save();
            }
            file_put_contents($marker, now()->toIso8601String());
        }
        $this->info('Website content initialized. Existing entries and image files were preserved.');

        return self::SUCCESS;
    }
}
