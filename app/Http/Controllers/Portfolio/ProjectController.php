<?php

namespace App\Http\Controllers\Portfolio;

use App\Http\Controllers\Controller;
use App\Services\PortfolioProjectService;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    /* =========================================
       PUBLIC PROJECTS PAGE
    ========================================= */

    public function index(): Response
    {
        return Inertia::render(
            'portfolio/projects'
        );
    }

    /* =========================================
       PUBLIC PROJECT DETAILS
    ========================================= */

    public function show(
        string $slug,
        PortfolioProjectService $service
    ): Response {

        $project = $service->getPublicProject($slug);

        return Inertia::render(

            'portfolio/project-details',

            [
                'slug' => $project->slug,

                'project' =>
                    $service->transformProject($project),

                'caseStudy' =>
                    $service->transformCaseStudy($project),
            ]
        );
    }
}