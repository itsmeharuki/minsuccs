<?php

namespace App\Domain\Content\Data;

final readonly class FeaturedVideoData
{
    public function __construct(public string $url, public string $embedUrl, public string $title, public ?ImageData $thumbnail = null) {}

    public static function fromUrl(mixed $url, string $title = 'College of Computer Studies', ?ImageData $thumbnail = null): ?self
    {
        if (! is_string($url) || strlen($url) > 1000 || ! filter_var($url, FILTER_VALIDATE_URL) || preg_match('/[\x00-\x20\\\\]/', $url)) {
            return null;
        }
        $parts = parse_url($url);
        if (($parts['scheme'] ?? '') !== 'https' || ! in_array(strtolower($parts['host'] ?? ''), ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com'], true) || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) {
            return null;
        }
        $path = $parts['path'] ?? '';
        $id = null;
        $reel = false;
        if (preg_match('~^/reel/([0-9]+)/?$~', $path, $match)) {
            $id = $match[1];
            $reel = true;
        } elseif (preg_match('~^/(?:[A-Za-z0-9_.-]+/)?videos/([0-9]+)/?$~', $path, $match)) {
            $id = $match[1];
        } elseif (in_array($path, ['/watch', '/watch/', '/video.php'], true)) {
            parse_str($parts['query'] ?? '', $query);
            $id = is_string($query['v'] ?? null) && ctype_digit($query['v']) ? $query['v'] : null;
        }
        if (! $id || strlen($id) > 30) {
            return null;
        }
        $canonical = $reel ? 'https://www.facebook.com/reel/'.$id.'/' : 'https://www.facebook.com/watch/?v='.$id;

        return new self($canonical, 'https://www.facebook.com/plugins/video.php?'.http_build_query(['href' => $canonical, 'show_text' => 'false', 'autoplay' => 'true', 'mute' => '1'], '', '&', PHP_QUERY_RFC3986), in_array(strtolower(trim($title)), ['', 'featured video', 'features video'], true) ? 'College of Computer Studies' : $title, $thumbnail);
    }
}
