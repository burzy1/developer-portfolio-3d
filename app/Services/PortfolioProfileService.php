<?php

namespace App\Services;

use App\Models\Profile;
use Illuminate\Support\Facades\Cache;

class PortfolioProfileService
{
    /* =========================================
       RETRIEVE PUBLIC PORTFOLIO PROFILE
    ========================================= */

    public function getPublicProfile(): ?array
    {
        return Cache::remember(

            config('portfolio.profile_cache_key'),

            now()->addMinutes(
                (int) config(
                    'portfolio.profile_cache_minutes',
                    60
                )
            ),

            function (): ?array {

                $profile = Profile::query()

                    ->where('is_public', true)

                    ->whereHas('user', function ($query) {

                        $query->where(
                            'email',
                            config('portfolio.owner_email')
                        )->where('role', 'admin');

                    })

                    ->with('activeSocialLinks')

                    ->first();

                if (!$profile) {
                    return null;
                }

                return [

                    'id' => $profile->id,

                    'name' => $profile->name,

                    'headline' => $profile->headline,

                    'introduction' => $profile->introduction,

                    'biography' => $profile->biography,

                    'location' => $profile->location,

                    'avatar' => PublicMedia::imageUrl($profile->avatar),

                    'aboutImage' => PublicMedia::imageUrl($profile->about_image),

                    /* CONTACT INFORMATION */

                    'email' => $profile->show_email
                        ? $profile->email
                        : null,

                    'phone' => $profile->show_phone
                        ? $profile->phone
                        : null,

                    'phoneDisplay' => $profile->show_phone
                        ? $profile->phone_display
                        : null,

                    'whatsapp' => $profile->show_whatsapp
                        ? $profile->whatsapp
                        : null,

                    /* ACTIVE SOCIAL LINKS */

                    'socialLinks' => $profile
                        ->activeSocialLinks

                        ->filter(function ($link) use ($profile) {

                            return $link->platform !== 'email'
                                || $profile->show_email;

                        })

                        ->map(fn ($link) => [

                            'id' => $link->id,

                            'platform' => $link->platform,

                            'label' => $link->label,

                            'url' => $link->url,

                        ])

                        ->values()

                        ->all(),
                ];
            }
        );
    }

    /* =========================================
       CLEAR PROFILE CACHE
    ========================================= */

    public function clearCache(): void
    {
        Cache::forget(
            config('portfolio.profile_cache_key')
        );
    }
}