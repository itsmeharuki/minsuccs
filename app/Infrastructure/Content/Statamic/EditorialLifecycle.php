<?php

namespace App\Infrastructure\Content\Statamic;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Statamic\Events\EntryDeleted;
use Statamic\Events\EntryDeleting;
use Statamic\Events\EntrySaved;
use Statamic\Events\EntrySaving;
use Statamic\Facades\Entry;

final class EditorialLifecycle
{
    public function saving(EntrySaving $event): void
    {
        $entry = $event->entry;
        if (! in_array($entry->collectionHandle(), config('ccs_content.kinds'), true)) {
            return;
        }
        $actor = auth()->user();
        if ($actor) {
            abort_unless($actor->isAdministrator(), 403);
        }
        $data = $entry->data()->all();
        if ($entry->collectionHandle() === 'research-extension') {
            Validator::make($data, ['activity_type' => 'nullable|in:research,extension'])->validate();
        }
        foreach (['body', 'summary'] as $field) {
            if (isset($data[$field]) && is_string($data[$field])) {
                $data[$field] = trim(strip_tags($data[$field]));
            }
        }
        if ($entry->published() && empty($data['released_at']) && $actor) {
            $data['released_at'] = now()->format('Y-m-d H:i:s');
        }
        $data['audience'] = $data['audience'] ?? 'public';
        $data['is_archived'] = (bool) ($data['is_archived'] ?? false);
        $duplicate = Entry::query()->where('collection', $entry->collectionHandle())->where('slug', $entry->slug())->get()->first(fn ($other) => $other->id() !== $entry->id());
        if ($duplicate) {
            throw ValidationException::withMessages(['slug' => 'This slug is already in use in this collection.']);
        }
        $rules = ['title' => 'required|string|max:180', 'summary' => 'required|string|max:500', 'body' => 'required|string|max:30000', 'audience' => 'required|in:'.($entry->collectionHandle() === 'announcements' ? 'public,students,both' : 'public'), 'released_at' => 'nullable|date', 'expires_at' => 'nullable|date|after:released_at', 'starts_at' => ($entry->collectionHandle() === 'events' ? 'required' : 'nullable').'|date', 'ends_at' => 'nullable|date|after:starts_at', 'venue' => 'nullable|string|max:255'];
        $image = function ($attribute, $value, $fail): void {
            if (! app(EditorialImages::class)->find($value)) {
                $fail('Select an uploaded website image.');
            }
        };
        Validator::make([...$data, 'slug' => $entry->slug()], [...$rules, 'slug' => 'required|alpha_dash:ascii|max:180', 'image' => ['nullable', 'string', $image], 'image_alt' => 'nullable|string|max:255', 'position' => 'nullable|string|max:180', 'images' => 'nullable|array|max:24', 'images.*' => ['string', 'distinct', $image]])->validate();
        foreach (['released_at', 'expires_at', 'starts_at', 'ends_at'] as $key) {
            $data[$key] = ! empty($data[$key]) ? CarbonImmutable::parse($data[$key], config('app.timezone'))->setTimezone(config('app.timezone'))->format('Y-m-d H:i:s') : null;
        }
        $entry->data($data);
        if ($actor) {
            $this->audit('content.save_requested', $entry);
        }
    }

    public function saved(EntrySaved $event): void
    {
        if (auth()->check()) {
            $this->audit('content.saved', $event->entry);
        }
    }

    public function deleting(EntryDeleting $event): void
    {
        if (auth()->check()) {
            abort_unless(auth()->user()->isAdministrator(), 403);
            $this->audit('content.delete_requested', $event->entry);
        }
    }

    public function deleted(EntryDeleted $event): void
    {
        if (auth()->check()) {
            $this->audit('content.deleted', $event->entry);
        }
    }

    private function audit(string $action, $entry): void
    {
        if (! in_array($entry->collectionHandle(), config('ccs_content.kinds'), true)) {
            return;
        }
        DB::table('audit_logs')->insert(['actor_id' => auth()->id(), 'action' => $action, 'subject_type' => 'statamic_entry', 'subject_id' => null, 'metadata' => json_encode(['entry_id' => $entry->id(), 'collection' => $entry->collectionHandle(), 'published' => $entry->published(), 'archived' => (bool) $entry->get('is_archived')]), 'created_at' => now()]);
    }
}
