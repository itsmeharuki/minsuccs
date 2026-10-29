<?php

namespace App\Domain\Content\Data;

final readonly class ImageData
{
    public function __construct(public string $url, public string $alt, public ?string $caption = null, public ?int $width = null, public ?int $height = null) {}
}
