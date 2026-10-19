<?php

namespace App\Domain\Content\Contracts;

interface NewsReader
{
    public function news(int $page = 1): array;
}
