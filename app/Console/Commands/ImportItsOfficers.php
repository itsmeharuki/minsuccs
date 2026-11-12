<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Statamic\Facades\AssetContainer;
use Statamic\Facades\GlobalSet;

class ImportItsOfficers extends Command
{
    protected $signature = 'ccs:import-its-officers {--replace : Explicitly replace the current public officer roster}';

    protected $description = 'Import the owner-supplied ITS roster and cleaned portraits, backing up existing CMS values';

    public function handle(): int
    {
        $global = GlobalSet::findByHandle('its');
        if ($global && ! $this->option('replace')) {
            $this->error('An ITS roster already exists. Review it and use --replace to deliberately replace it.');

            return self::FAILURE;
        }
        $rows = json_decode(file_get_contents(resource_path('its-officers-supplied.json')), true, flags: JSON_THROW_ON_ERROR)['officers'];
        // Preflight every source before changing any public content.
        foreach ($rows as $row) {
            if (! preg_match('~^officers/supplied/[a-z0-9-]+\.webp$~', $row['photo']) || ! is_file(resource_path($row['photo']))) {
                $this->error('A cleaned portrait is missing. No roster changes were made.');

                return self::FAILURE;
            }
        }
        $previous = $global?->in('default')?->data()->all() ?? [];
        $backup = 'its-imports/'.now()->format('Ymd-His').'-'.Str::uuid().'/previous.json';
        if (! Storage::disk('local')->put($backup, json_encode($previous, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR))) {
            $this->error('The existing roster could not be backed up. No roster changes were made.');

            return self::FAILURE;
        }
        foreach ($rows as $row) {
            if (! Storage::disk('editorial')->exists($row['photo'])) {
                Storage::disk('editorial')->put($row['photo'], file_get_contents(resource_path($row['photo'])));
            }
            AssetContainer::find('ccs_media')->contents()->add($row['photo'])->save();
        }
        $data = [...$previous,
            'enabled' => $previous['enabled'] ?? true,
            'heading' => $previous['heading'] ?? 'Information Technology Society officers',
            'sample' => false,
            'officers' => array_map(fn ($row) => collect($row)->only(['name', 'position', 'year', 'section', 'photo'])->all(), $rows),
        ];
        if (! $global) {
            $global = GlobalSet::make('its')->title('ITS officers');
            $global->makeLocalization('default')->data($data)->save();
            $global->save();
        } else {
            $global->in('default')->data($data)->save();
        }
        $this->info(count($rows).' supplied portraits imported. Previous values backed up privately: '.$backup);

        return self::SUCCESS;
    }
}
