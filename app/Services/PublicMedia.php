<?php
namespace App\Services;

use App\Models\PortfolioMedia;
use Closure;

/** Central media validation and public URL resolution for old and new modules. */
class PublicMedia
{
    public static function imageRule(): Closure
    {
        return function ($attribute, $value, $fail) {
            if ($value === null) return;
            if (!is_string($value) || !preg_match('#^/media/([0-9a-f-]{36})$#D', $value, $matches) || !PortfolioMedia::whereKey($matches[1])->where('is_public', true)->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])->exists()) {
                $fail('Select a published JPEG, PNG or WebP image from the media library.');
            }
        };
    }

    public static function imageUrl(?string $value): ?string
    {
        if (!$value) return null;
        if (preg_match('#^/media/([0-9a-f-]{36})$#D', $value, $matches)) {
            return PortfolioMedia::whereKey($matches[1])->where('is_public', true)->whereIn('mime_type', ['image/jpeg','image/png','image/webp'])->exists() ? $value : null;
        }
        // Retain existing local static photographs; new admin assignments use the media library.
        if (preg_match('#^/?(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_.-]+\.(?:jpe?g|png|webp)$#iD',$value)) return '/'.ltrim($value,'/');
        return null;
    }

    /** Resolve a list with one media query, without cross-request caching. */
    public static function imageMap(array $values): array
    {
        $result = []; $media = [];
        foreach (array_unique(array_filter($values, 'is_string')) as $value) {
            if (preg_match('#^/media/([0-9a-f-]{36})$#D', $value, $matches)) {
                $media[$value] = $matches[1];
            } else {
                $result[$value] = self::imageUrl($value);
            }
        }
        if ($media) {
            $allowed = array_fill_keys(PortfolioMedia::whereIn('id', array_values($media))->where('is_public',true)->whereIn('mime_type',['image/jpeg','image/png','image/webp'])->pluck('id')->all(), true);
            foreach ($media as $url => $id) $result[$url] = isset($allowed[$id]) ? $url : null;
        }
        return $result;
    }

    public static function resumeUrl(?string $value): ?string
    {
        if ($value === '/documents/Burhan_Ahmad_CV.pdf') return $value;
        if (is_string($value) && preg_match('#^/media/([0-9a-f-]{36})$#D',$value,$matches)) {
            return PortfolioMedia::whereKey($matches[1])->where('is_public',true)->where('mime_type','application/pdf')->exists() ? $value : null;
        }
        return null;
    }
}
