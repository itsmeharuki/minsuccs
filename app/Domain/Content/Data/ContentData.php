<?php

namespace App\Domain\Content\Data;

readonly class ContentData
{
    public function __construct(public string $slug, public string $title, public string $summary, public string $body, public ?string $publishedAt, public ?string $startsAt, public ?string $venue, public string $kind, public ?ImageData $image = null, public array $images = [], public ?string $position = null, public ?string $endsAt = null, public ?string $activityType = null) {}
}
