<?php

namespace App\Infrastructure\Content\Statamic;

use App\Domain\Content\Data\ImageData;
use Statamic\Facades\AssetContainer;

final class EditorialImages
{
    public function find(mixed $path, string $fallbackAlt = '', ?string $overrideAlt = null): ?ImageData
    {
        if (is_array($path)) {
            $path = $path[0] ?? null;
        }
        if (! is_string($path) || $path === '' || str_contains($path, '..') || str_starts_with($path, '/') || str_contains($path, ':') || str_contains($path, '\\')) {
            return null;
        }
        $asset = AssetContainer::find('ccs_media')?->asset($path);
        if (! $asset || ! $asset->exists() || ! in_array(strtolower($asset->extension()), ['jpg', 'jpeg', 'png', 'webp'], true)) {
            return null;
        }

        return new ImageData($asset->url(), strip_tags((string) ($overrideAlt ?: $asset->get('alt') ?: $fallbackAlt)), strip_tags((string) $asset->get('caption')) ?: null, $asset->width(), $asset->height());
    }
}
