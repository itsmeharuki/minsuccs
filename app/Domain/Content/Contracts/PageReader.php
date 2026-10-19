<?php

namespace App\Domain\Content\Contracts;

use App\Domain\Content\Data\ContentData;

interface PageReader
{
    public function find(string $kind, string $slug, string $audience = 'public'): ?ContentData;

    public function listing(string $kind, string $audience = 'public', string $search = '', int $page = 1): array;
}
