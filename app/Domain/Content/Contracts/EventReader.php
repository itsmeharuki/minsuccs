<?php

namespace App\Domain\Content\Contracts;

interface EventReader
{
    public function events(string $audience = 'public', int $page = 1): array;
}
