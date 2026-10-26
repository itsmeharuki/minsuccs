<?php

namespace App\Console\Commands;

use App\Infrastructure\Content\Database\EditorialRecord;
use Illuminate\Console\Command;
use Statamic\Facades\Collection;
use Statamic\Facades\Entry;
use Statamic\Support\Str;

class ImportEditorialToStatamic extends Command
{
    protected $signature = 'ccs:import-statamic {--dry-run : Validate mappings and report changes without writing}';

    protected $description = 'Idempotently migrate legacy editorial records to Statamic; academics are never imported';

    public function handle(): int
    {
        $planned = [];
        $skipped = 0;
        $errors = [];
        foreach (EditorialRecord::orderBy('id')->cursor() as $row) {
            if (! in_array($row->kind, config('ccs_content.kinds'), true) || ! Collection::find($row->kind)) {
                $errors[] = 'Unsupported collection for legacy record '.$row->id;

                continue;
            }
            if (Str::slug($row->slug) !== $row->slug) {
                $errors[] = 'Non-canonical slug needs an approved redirect before import: legacy record '.$row->id;

                continue;
            }
            $date = fn ($value) => $value?->setTimezone(config('app.timezone'))->format('Y-m-d H:i:s');
            $data = ['title' => $row->title, 'summary' => strip_tags($row->summary), 'body' => strip_tags($row->body), 'audience' => $row->audience, 'is_archived' => $row->status === 'archived', 'released_at' => $date($row->published_at), 'expires_at' => $date($row->expires_at), 'starts_at' => $date($row->starts_at), 'ends_at' => $date($row->ends_at), 'venue' => $row->venue, 'legacy_id' => $row->id, 'legacy_updated_by' => $row->updated_by];
            $checksum = hash('sha256', json_encode([$data, $row->slug, $row->status], JSON_THROW_ON_ERROR));
            if ($existing = Entry::find($row->uuid)) {
                if ($existing->collectionHandle() === $row->kind && (int) $existing->get('legacy_id') === $row->id && $existing->get('legacy_checksum') === $checksum) {
                    $skipped++;

                    continue;
                }$errors[] = 'UUID conflict for legacy record '.$row->id;

                continue;
            }
            if (Entry::query()->where('collection', $row->kind)->where('slug', $row->slug)->first()) {
                $errors[] = 'Slug conflict for legacy record '.$row->id;

                continue;
            }
            $planned[] = ['uuid' => $row->uuid, 'kind' => $row->kind, 'slug' => $row->slug, 'published' => $row->status === 'published', 'data' => [...$data, 'legacy_checksum' => $checksum]];
        }
        if ($errors) {
            foreach ($errors as $error) {
                $this->error($error);
            }$this->error('No entries were written. Resolve conflicts and repeat the dry run.');

            return self::FAILURE;
        }
        $this->info(sprintf('%s: %d to import; %d already mapped.', $this->option('dry-run') ? 'Dry run' : 'Migration', count($planned), $skipped));
        if (! $this->option('dry-run')) {
            foreach ($planned as $map) {
                Entry::make()->id($map['uuid'])->collection($map['kind'])->locale('default')->slug($map['slug'])->data($map['data'])->published($map['published'])->saveQuietly();
            }
        }

        return self::SUCCESS;
    }
}
