<?php

namespace App\Infrastructure\Content\Database;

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

final class DatabaseContentReader implements AnnouncementReader, EventReader, MediaUrlResolver, NewsReader, PageReader
{
    private function data(EditorialRecord $r): ContentData
    {
        $class = match ($r->kind) {
            'announcements' => AnnouncementData::class,
            'news' => NewsData::class,
            'events' => EventData::class,
            default => PageData::class,
        };

        return new $class($r->slug, $r->title, $r->summary, $r->body, $r->published_at?->toIso8601String(), $r->starts_at?->toIso8601String(), $r->venue, $r->kind, endsAt: $r->ends_at?->toIso8601String());
    }

    public function find(string $kind, string $slug, string $audience = 'public'): ?ContentData
    {
        $r = EditorialRecord::visibleTo($audience)->where('kind', $kind)->where('slug', $slug)->first();

        return $r ? $this->data($r) : null;
    }

    public function listing(string $kind, string $audience = 'public', string $search = '', int $page = 1): array
    {
        $records = EditorialRecord::visibleTo($audience)->where('kind', $kind)->when($search, fn ($q) => $q->where(fn ($q) => $q->where('title', 'like', '%'.$search.'%')->orWhere('summary', 'like', '%'.$search.'%')))->orderByDesc('published_at')->orderByDesc('id')->paginate($kind === 'faculty' ? 12 : 9, ['*'], 'page', max(1, $page));

        return ['items' => $records->getCollection()->map(fn ($r) => $this->data($r))->all(), 'page' => $records->currentPage(), 'lastPage' => $records->lastPage(), 'total' => $records->total()];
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
        $records = EditorialRecord::visibleTo($audience)->where('kind', 'events')->where('starts_at', '>=', now()->startOfDay())->orderBy('starts_at')->orderBy('id')->paginate(9, ['*'], 'page', max(1, $page));

        return ['items' => $records->getCollection()->map(fn ($r) => $this->data($r))->all(), 'page' => $records->currentPage(), 'lastPage' => $records->lastPage(), 'total' => $records->total()];
    }

    public function campusBackground(): string
    {
        return app(SiteContentReader::class)->read()->branding['campusImage']?->url ?? '';
    }
}
