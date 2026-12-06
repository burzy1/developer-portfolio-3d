<?php

namespace App\Services;

use App\Models\Project;

class PortfolioProjectService
{
    /* =========================================
       RETRIEVE ALL PUBLIC PROJECTS
    ========================================= */

    public function getPublicProjects(): array
    {
        $projects = Project::query()

            ->published()

            ->ordered()

            ->with([
                'category',
                'technologies',
            ])

            ->get();

        $images = PublicMedia::imageMap($projects->pluck('image')->all());
        return $projects->map(fn (Project $project) =>
                $this->transformProject($project, $images)
            )

            ->values()

            ->all();
    }

    /* =========================================
       RETRIEVE INDIVIDUAL PUBLIC PROJECT
    ========================================= */

    public function getPublicProject(string $slug): Project
    {
        return Project::query()

            ->published()

            ->where('slug', $slug)

            ->with([
                'category',
                'technologies',
                'caseStudy',
                'images',
            ])

            ->firstOrFail();
    }

    /* =========================================
       TRANSFORM PROJECT DATA FOR REACT
    ========================================= */

    public function transformProject(Project $project, ?array $images = null): array
    {
        $technologies = $project->technologies

            ->pluck('name')

            ->merge($project->additional_technologies ?? [])

            ->unique()

            ->map(fn ($name) => [
                'name' => $name,
            ])

            ->values()

            ->all();

        return [

            'id' => $project->id,

            'title' => $project->title,

            'slug' => $project->slug,

            'description' => $project->description,

            'category' => $project->category->slug,

            'status' => $project->development_status,

            'image' => $images === null ? PublicMedia::imageUrl($project->image) : ($images[$project->image] ?? null),

            'technologies' => $technologies,

            'githubUrl' => $project->github_url,

            'liveUrl' => $project->live_url,

            'featured' => $project->featured,

            'isPlaceholder' => false,
        ];
    }

    /* =========================================
       TRANSFORM PROJECT CASE STUDY
    ========================================= */

    public function transformCaseStudy(Project $project): array
    {
        $study = $project->caseStudy;
        $images = PublicMedia::imageMap($project->images->pluck('image')->all());

        return [

            'slug' => $project->slug,

            'overview' =>
                $study?->overview ?? $project->description,

            'problemStatement' =>
                $study?->problem_statement,

            'proposedSolution' =>
                $study?->proposed_solution,

            'projectType' =>
                $study?->project_type,

            'role' => $study?->role,

            'features' => $study?->features ?? [],

            'architecture' => $study?->architecture ?? [],

            'databaseEntities' =>
                $study?->database_entities ?? [],

            'designPatterns' =>
                $study?->design_patterns ?? [],

            'challenges' =>
                $study?->challenges ?? [],

            'securityPractices' =>
                $study?->security_practices ?? [],

            'learningOutcomes' =>
                $study?->learning_outcomes ?? [],

            'screenshots' => $project->images
                ->filter(fn ($image) => ($images[$image->image] ?? null) !== null)

                ->map(fn ($image) => [

                    'id' => $image->id,

                    'image' => $images[$image->image] ?? null,

                    'caption' => $image->caption ?? '',

                ])

                ->values()

                ->all(),
        ];
    }
}