<?php

namespace App\Domain\Content\Contracts;

use App\Domain\Content\Data\SiteContentData;

interface SiteContentReader
{
    public function read(): SiteContentData;
}
