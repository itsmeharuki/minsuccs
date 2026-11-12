<?php

namespace App\Http\Controllers\Public;

use App\Domain\Content\Contracts\AnnouncementReader;
use App\Domain\Content\Contracts\EventReader;
use App\Domain\Content\Contracts\MediaUrlResolver;
use App\Domain\Content\Contracts\NewsReader;
use App\Domain\Content\Contracts\PageReader;
use App\Domain\Content\Contracts\SiteContentReader;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteController
{
    public function __construct(private AnnouncementReader $announcements, private NewsReader $news, private EventReader $events, private PageReader $pages, private MediaUrlResolver $media) {}

    public function home(): Response
    {
        return $this->render('public/Home', [
            'announcements' => $this->announcements->announcements(),
            'news' => $this->news->news(),
            'events' => $this->events->events(),
            'programs' => $this->pages->listing('programs'),
            'about' => $this->pages->find('pages', 'about'),
            'sectionPages' => collect(['programs', 'faculty', 'news'])->mapWithKeys(fn ($kind) => [$kind => $this->pages->find('pages', $kind)])->all(),
            'background' => $this->media->campusBackground(),
        ]);
    }

    public function listing(Request $request, PageReader $pages, string $kind): Response
    {
        $request->validate(['q' => ['nullable', 'string', 'max:120'], 'page' => ['nullable', 'integer', 'min:1']]);

        return $this->render($kind === 'research-extension' ? 'public/ResearchExtension' : 'public/Listing', ['kind' => $kind, 'records' => $pages->listing($kind, search: $request->string('q')->toString(), page: $request->integer('page', 1)), 'search' => $request->string('q')->toString(), 'introPage' => $pages->find('pages', $kind)]);
    }

    public function officers(SiteContentReader $site): Response
    {
        abort_unless($site->read()->officers['enabled'], 404);

        return $this->render('public/Officers', []);
    }

    public function detail(PageReader $pages, string $kind, string $slug): Response
    {
        $record = $pages->find($kind, $slug);
        abort_unless($record, 404);

        return $this->render('public/Detail', ['record' => $record]);
    }

    public function page(PageReader $pages, string $slug): Response
    {
        return $this->render('public/Information', ['slug' => $slug, 'record' => $pages->find('pages', $slug)]);
    }

    private function render(string $component, array $props): Response
    {
        return Inertia::render($component, [
            ...$props,
            'publicUpdates' => function () use ($props) {
                $announcement = ($props['announcements'] ?? $this->announcements->announcements())['items'][0] ?? null;
                $event = ($props['events'] ?? $this->events->events())['items'][0] ?? null;

                return collect([$announcement, $event])->filter()->map(fn ($item) => [
                    'kind' => $item->kind,
                    'title' => $item->title,
                    'url' => '/'.$item->kind.'/'.rawurlencode($item->slug),
                ])->values()->all();
            },
        ]);
    }
}
