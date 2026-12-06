<?php
namespace App\Observers;
use App\Models\User;
use App\Services\PortfolioProfileService;
use Illuminate\Contracts\Events\ShouldHandleEventsAfterCommit;
class PortfolioOwnerObserver implements ShouldHandleEventsAfterCommit
{
    public function updated(User $user): void
    {
        if ($user->wasChanged(['role','email'])) app(PortfolioProfileService::class)->clearCache();
    }
    public function deleted(User $user): void
    {
        app(PortfolioProfileService::class)->clearCache();
    }
}
