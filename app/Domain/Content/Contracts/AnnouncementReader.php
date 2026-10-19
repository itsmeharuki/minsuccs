<?php

namespace App\Domain\Content\Contracts;

interface AnnouncementReader
{
    public function announcements(string $audience = 'public', int $page = 1): array;
}
