<?php

namespace App\Observers;

use App\Models\Profile;
use App\Services\PortfolioProfileService;
use Illuminate\Contracts\Events\ShouldHandleEventsAfterCommit;

class ProfileObserver implements ShouldHandleEventsAfterCommit
{
    public function saved(Profile $profile): void
    {
        app(PortfolioProfileService::class)
            ->clearCache();
    }

    public function deleted(Profile $profile): void
    {
        app(PortfolioProfileService::class)
            ->clearCache();
    }
}