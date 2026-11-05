<?php

namespace Tests\Unit;

use App\Domain\Content\Data\FeaturedVideoData;
use PHPUnit\Framework\TestCase;

class FeaturedVideoDataTest extends TestCase
{
    public function test_generic_titles_use_the_college_name_but_editorial_captions_are_preserved(): void
    {
        foreach (['', 'Featured video', 'Features video', ' featured VIDEO '] as $title) {
            $this->assertSame('College of Computer Studies', FeaturedVideoData::fromUrl('https://www.facebook.com/reel/123/', $title)->title);
        }
        $this->assertSame('CCS student life', FeaturedVideoData::fromUrl('https://www.facebook.com/reel/123/', 'CCS student life')->title);
    }
}
