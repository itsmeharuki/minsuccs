<?php

namespace App\Infrastructure\Content\Statamic;

use App\Domain\Content\Contracts\SiteContentReader;
use App\Domain\Content\Data\FeaturedVideoData;
use App\Domain\Content\Data\SiteContentData;
use Statamic\Facades\GlobalSet;

final class StatamicSiteContentReader implements SiteContentReader
{
    public function __construct(private EditorialImages $images) {}

    public function read(): SiteContentData
    {
        $values = GlobalSet::findByHandle('site')?->in('default');
        $text = fn (string $key): string => trim(strip_tags((string) $values?->get($key)));
        $links = fn (string $key): array => collect($values?->get($key) ?? [])->filter(fn ($row) => is_array($row) && $this->safeUrl($row['url'] ?? null))->map(fn ($row) => ['label' => strip_tags((string) ($row['label'] ?? '')), 'url' => $row['url'], 'description' => strip_tags((string) ($row['description'] ?? ''))])->values()->all();

        $deanEnabled = (bool) $values?->get('dean_enabled') && $text('dean_message') !== '';
        $statisticsEnabled = (bool) $values?->get('statistics_enabled');
        $its = GlobalSet::findByHandle('its')?->in('default');
        $clean = fn ($value) => is_scalar($value) ? trim(strip_tags((string) $value)) : '';
        $officers = collect($its?->get('enabled') ? ($its->get('officers') ?? []) : [])
            ->filter(fn ($row) => is_array($row) && $clean($row['name'] ?? '') !== '' && $clean($row['position'] ?? '') !== '')
            ->map(fn ($row) => ['name' => $clean($row['name']), 'position' => $clean($row['position']), 'year' => $clean($row['year'] ?? ''), 'section' => $clean($row['section'] ?? ''), 'photo' => $this->images->find($row['photo'] ?? null, $clean($row['name']))])->values()->all();

        return new SiteContentData(
            ['universityName' => $text('university_name'), 'universityShort' => $text('university_short'), 'collegeName' => $text('college_name'), 'collegeShort' => $text('college_short'), 'schoolLogo' => $this->images->find($values?->get('school_logo'), $text('university_name')), 'departmentLogo' => $this->images->find($values?->get('department_logo'), $text('college_name')), 'campusImage' => $this->images->find($values?->get('campus_image')), 'notice' => $text('notice')],
            ['video' => FeaturedVideoData::fromUrl($text('featured_video_url'), $text('featured_video_title'), $this->images->find($values?->get('featured_video_thumbnail'), 'CCS video preview') ?? $this->images->find($values?->get('campus_image'), 'MinSU campus')), 'photo' => $this->images->find($values?->get('hero_image'), 'CCS students in department uniforms'), 'title' => $text('hero_title'), 'description' => $text('hero_description'), 'primary' => ['label' => $text('primary_label'), 'url' => $this->safeUrl($text('primary_url')) ? $text('primary_url') : '/'], 'secondary' => ['label' => $text('secondary_label'), 'url' => $this->safeUrl($text('secondary_url')) ? $text('secondary_url') : '/'], 'quickLinks' => $links('quick_links'), 'updatesHeading' => $text('updates_heading'), 'portalTitle' => $text('portal_title'), 'portalDescription' => $text('portal_description'), 'portalButton' => $text('portal_button')],
            ['main' => $links('navigation'), 'additional' => $links('mobile_links')],
            ['description' => $text('footer_description'), 'groups' => [['heading' => $text('footer_college_heading'), 'links' => $links('footer_college_links')], ['heading' => $text('footer_updates_heading'), 'links' => $links('footer_updates_links')]], 'portalDescription' => $text('footer_portal_description'), 'copyright' => $text('copyright'), 'legalLinks' => $links('legal_links')],
            ['enabled' => $deanEnabled, 'heading' => $text('dean_heading'), 'name' => $deanEnabled ? $text('dean_name') : '', 'position' => $deanEnabled ? $text('dean_position') : '', 'message' => $deanEnabled ? $text('dean_message') : '', 'photo' => $deanEnabled ? $this->images->find($values?->get('dean_photo'), $text('dean_name')) : null],
            ['enabled' => $statisticsEnabled, 'heading' => $text('statistics_heading'), 'items' => collect($statisticsEnabled ? ($values?->get('statistics') ?? []) : [])->filter(fn ($row) => is_array($row) && is_numeric($row['value'] ?? null))->map(fn ($row) => ['label' => strip_tags((string) ($row['label'] ?? '')), 'value' => max(0, (int) $row['value'])])->values()->all()],
            ['address' => $text('contact_address'), 'email' => filter_var($text('contact_email'), FILTER_VALIDATE_EMAIL) ? $text('contact_email') : '', 'phone' => $text('contact_phone'), 'mapUrl' => str_starts_with($text('contact_map_url'), 'https://') && $this->safeUrl($text('contact_map_url')) ? $text('contact_map_url') : ''],
            ['enabled' => (bool) $its?->get('enabled'), 'heading' => $clean($its?->get('heading')) ?: 'Information Technology Society officers', 'sample' => (bool) $its?->get('sample'), 'items' => $officers],
        );
    }

    private function safeUrl(mixed $url): bool
    {
        return is_string($url) && ! preg_match('/[\x00-\x20\\\\]/', $url) && ((str_starts_with($url, '/') && ! str_starts_with($url, '//')) || (str_starts_with($url, 'https://') && filter_var($url, FILTER_VALIDATE_URL)));
    }
}
