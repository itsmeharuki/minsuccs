<?php

namespace App\Domain\Content\Data;

final readonly class SiteContentData
{
    public function __construct(public array $branding, public array $home, public array $navigation, public array $footer, public array $dean, public array $statistics, public array $contact, public array $officers = ['enabled' => false, 'heading' => '', 'sample' => false, 'items' => []]) {}
}
