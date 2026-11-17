<?php

namespace App\Infrastructure\Content\Statamic;

use App\Domain\Content\Contracts\AnnouncementReader;
use App\Domain\Content\Contracts\EventReader;
use App\Domain\Content\Contracts\MediaUrlResolver;
use App\Domain\Content\Contracts\NewsReader;
use App\Domain\Content\Contracts\PageReader;
use App\Domain\Content\Contracts\SiteContentReader;
use App\Domain\Content\Data\AnnouncementData;
use App\Domain\Content\Data\ContentData;
use App\Domain\Content\Data\EventData;
use App\Domain\Content\Data\NewsData;
use App\Domain\Content\Data\PageData;
use Carbon\CarbonImmutable;
use Statamic\Facades\Entry;

final class StatamicContentReader implements AnnouncementReader, EventReader, MediaUrlResolver, NewsReader, PageReader
{
    private function visible(string $kind, string $audience)
    {
        return Entry::query()->where('collection', $kind)->where('published', true)->where('is_archived', false)
            ->whereNotNull('released_at')->where('released_at', '<=', now())
            ->whereIn('audience', $audience === 'students' ? ['public', 'students', 'both'] : ['public', 'both'])
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()));
    }

    private function data($entry): ContentData
    {
        $kind = $entry->collectionHandle();
        $class = match ($kind) {
            'announcements' => AnnouncementData::class,'news' => NewsData::class,'events' => EventData::class,default => PageData::class
        };
        $date = fn ($value) => $value ? CarbonImmutable::parse($value, config('app.timezone'))->toIso8601String() : null;

        $images = app(EditorialImages::class);
        $gallery = collect($entry->get('images') ?? [])->map(fn ($path) => $images->find($path, (string) $entry->get('title')))->filter()->values()->all();

        return new $class($entry->slug(), (string) $entry->get('title'), (string) $entry->get('summary'), (string) $entry->get('body'), $date($entry->get('released_at')), $date($entry->get('starts_at')), $entry->get('venue'), $kind, $images->find($entry->get('image'), (string) $entry->get('title'), $entry->get('image_alt')) ?? ($gallery[0] ?? null), $gallery, $entry->get('position'), $date($entry->get('ends_at')), in_array($entry->get('activity_type'), ['research', 'extension'], true) ? $entry->get('activity_type') : null);
    }

    public function find(string $kind, string $slug, string $audience = 'public'): ?ContentData
    {
        $entry = $this->visible($kind, $audience)->where('slug', $slug)->first();

        return $entry ? $this->data($entry) : null;
    }

    private function paginate($query, int $page, int $perPage = 9): array
    {
        $records = $query->paginate($perPage, ['*'], 'page', max(1, $page));

        return ['items' => $records->getCollection()->map(fn ($e) => $this->data($e))->values()->all(), 'page' => $records->currentPage(), 'lastPage' => $records->lastPage(), 'total' => $records->total()];
    }

    public function listing(string $kind, string $audience = 'public', string $search = '', int $page = 1): array
    {
        return $this->paginate($this->visible($kind, $audience)->when($search, fn ($q) => $q->where(fn ($q) => $q->where('title', 'like', '%'.$search.'%')->orWhere('summary', 'like', '%'.$search.'%')))->orderBy('released_at', 'desc')->orderBy('id'), $page, $kind === 'faculty' ? 12 : 9);
    }

    public function announcements(string $audience = 'public', int $page = 1): array
    {
        return $this->listing('announcements', $audience, page: $page);
    }

    public function news(int $page = 1): array
    {
        return $this->listing('news', page: $page);
    }

    public function events(string $audience = 'public', int $page = 1): array
    {
        return $this->paginate($this->visible('events', $audience)->where('starts_at', '>=', now()->startOfDay())->orderBy('starts_at')->orderBy('id'), $page);
    }

    public function campusBackground(): string
    {
        return app(SiteContentReader::class)->read()->branding['campusImage']?->url ?? '';
    }
}
