<?php

namespace App\Http\Middleware;

use App\Services\PortfolioProfileService;
use App\Services\PortfolioTechnologyService;
use App\Services\PortfolioProjectService;
use App\Services\PortfolioCertificationService;
use App\Services\PortfolioEducationService;
use App\Services\PortfolioContentService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [

            ...parent::share($request),

            'name' => config('app.name'),

            'auth' => [
                'user' => $request->user(),
            ],

            'sidebarOpen' =>
                !$request->hasCookie('sidebar_state')
                || $request->cookie('sidebar_state') === 'true',

            /* PROFILE */

            'portfolioProfile' => fn () =>
                app(PortfolioProfileService::class)
                    ->getPublicProfile(),

            /* TECHNOLOGIES */

            'portfolioTechnologies' => fn () =>
                app(PortfolioTechnologyService::class)
                    ->getPublicTechnologies(),

            'portfolioTechnologyCategories' => fn () =>
                app(PortfolioTechnologyService::class)
                    ->getPublicCategories(),

            /* PROJECTS */

            'portfolioProjects' => fn () =>
                app(PortfolioProjectService::class)
                    ->getPublicProjects(),

            /* CERTIFICATIONS */

            'portfolioCertifications' => fn () =>
                app(PortfolioCertificationService::class)
                    ->getPublicCertifications(),

            'portfolioCertificationCategories' => fn () =>
                app(PortfolioCertificationService::class)
                    ->getPublicCategories(),

            /* EDUCATION */

            'portfolioEducation' => fn () =>
                app(PortfolioEducationService::class)
                    ->getPublicEducation(),

            'portfolioCurrentEducation' => fn () =>
                app(PortfolioEducationService::class)
                    ->getCurrentEducation(),

            'portfolioSemesters' => fn () =>
                app(PortfolioEducationService::class)
                    ->getPublicSemesters(),

            'portfolioAcademicKnowledge' => fn () =>
                app(PortfolioEducationService::class)
                    ->getPublicKnowledgeAreas(),

            // Resolved only when Inertia needs the public content payload.
            'portfolioContent' => fn () => app(PortfolioContentService::class)->allPublic(),
        ];
    }
}