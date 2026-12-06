<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateProfileRequest;
use App\Services\PortfolioProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Arr;

class ProfileController extends Controller
{
    /* =========================================
       RETRIEVE ADMINISTRATOR PROFILE
    ========================================= */

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user->isAdmin()
            && $user->email === config('portfolio.owner_email'),
            403
        );

        $profile = $user->profile()
            ->with('socialLinks')
            ->firstOrFail();

        return response()->json([
            'profile' => $profile,
        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    /* =========================================
       UPDATE PROFESSIONAL PROFILE
    ========================================= */

    public function update(
        UpdateProfileRequest $request,
        PortfolioProfileService $service
    ) {

        $validated = $request->validated();

        $profile = DB::transaction(
            function () use ($request, $validated) {

                $profile = $request->user()
                    ->profile()
                    ->lockForUpdate()
                    ->firstOrFail();

                $profile->update(
                    Arr::except(
                        $validated,
                        ['social_links']
                    )
                );

                if (array_key_exists('social_links', $validated)) {

                    foreach ($validated['social_links'] as $link) {

                        $profile->socialLinks()->updateOrCreate(

                            [
                                'platform' => $link['platform'],
                            ],

                            [
                                'label' => $link['label'],

                                'url' => $link['url'],

                                'is_active' => $link['is_active'],

                                'sort_order' => $link['sort_order'],
                            ]
                        );
                    }
                }

                return $profile;
            }
        );

        $service->clearCache();

        if ($request->expectsJson()) {

            return response()->json([

                'message' =>
                    'Professional profile updated successfully.',

                'profile' =>
                    $profile->fresh()->load('socialLinks'),

            ])->header(
                'Cache-Control',
                'private, no-store'
            );
        }

        return back()->with(
            'success',
            'Professional profile updated successfully.'
        );
    }
}