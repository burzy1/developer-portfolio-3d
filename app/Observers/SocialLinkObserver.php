<?php

namespace App\Observers;

use App\Models\SocialLink;
use App\Services\PortfolioProfileService;
use Illuminate\Contracts\Events\ShouldHandleEventsAfterCommit;

class SocialLinkObserver implements ShouldHandleEventsAfterCommit
{
    public function saved(SocialLink $socialLink): void
    {
        app(PortfolioProfileService::class)
            ->clearCache();
    }

    public function deleted(SocialLink $socialLink): void
    {
        app(PortfolioProfileService::class)
            ->clearCache();
    }
}