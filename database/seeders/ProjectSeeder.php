<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\Technology;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ProjectSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'web' => 'Web Development',
            'mobile' => 'Mobile Applications',
            'desktop' => 'Desktop Applications',
            'ai' => 'Artificial Intelligence',
            'other' => 'Other Projects',
        ];

        $records = json_decode(
            File::get(database_path('data/projects.json')),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        $caseStudies = json_decode(
            File::get(database_path('data/project-case-studies.json')),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        Validator::make(
            ['projects' => $records],
            [
                'projects' => ['required', 'array', 'min:1'],
                'projects.*.title' => ['required', 'string', 'max:255'],
                'projects.*.slug' => [
                    'required',
                    'string',
                    'distinct',
                    'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                ],
                'projects.*.description' => ['required', 'string'],
                'projects.*.category' => [
                    'required',
                    Rule::in(array_keys($categories)),
                ],
                'projects.*.status' => [
                    'required',
                    Rule::in(Project::DEVELOPMENT_STATUSES),
                ],
                'projects.*.technologies' => ['present', 'array'],
                'projects.*.technologies.*.name' => [
                    'required', 'string', 'max:100',
                ],
            ]
        )->validate();

        $caseStudyMap = [];

        foreach ($caseStudies as $key => $study) {

            $slug = $study['slug']
                ?? (is_string($key) ? $key : null);

            if ($slug) {
                $caseStudyMap[$slug] = $study;
            }
        }

        DB::transaction(function () use (
            $categories,
            $records,
            $caseStudyMap
        ) {

            $categoryIds = [];

            foreach ($categories as $slug => $name) {

                $category = ProjectCategory::firstOrCreate(
                    ['slug' => $slug],
                    [
                        'name' => $name,
                        'sort_order' => count($categoryIds),
                    ]
                );

                $categoryIds[$slug] = $category->id;
            }

            $technologyIds = Technology::all()
                ->mapWithKeys(fn ($technology) => [
                    mb_strtolower($technology->name) => $technology->id,
                ]);

            $aliases = [
                'html' => 'html5',
                'css' => 'css3',
                'gemini' => 'google gemini',
                'gemini ai' => 'google gemini',
                'inertia' => 'inertia.js',
            ];

            foreach ($records as $index => $record) {

                $matchedIds = [];

                $additionalTechnologies = [];

                foreach ($record['technologies'] as $technology) {

                    $name = trim($technology['name']);

                    $key = mb_strtolower($name);

                    $key = $aliases[$key] ?? $key;

                    if ($technologyIds->has($key)) {

                        $matchedIds[] = $technologyIds[$key];

                    } else {

                        $additionalTechnologies[] = $name;
                    }
                }

                $isPlaceholder = $record['isPlaceholder'] ?? false;

                $project = Project::withTrashed()->firstOrCreate(

                    ['slug' => $record['slug']],

                    [
                        'category_id' =>
                            $categoryIds[$record['category']],

                        'title' => $record['title'],

                        'description' => $record['description'],

                        'image' => $record['image'] ?? null,

                        'github_url' => $record['githubUrl'] ?? null,

                        'live_url' => $record['liveUrl'] ?? null,

                        'development_status' => $record['status'],

                        'publication_status' =>
                            $isPlaceholder ? 'draft' : 'published',

                        'published_at' =>
                            $isPlaceholder ? null : now(),

                        'featured' => $record['featured'] ?? false,

                        'additional_technologies' =>
                            array_values(array_unique($additionalTechnologies)),

                        'sort_order' => $index + 1,
                    ]
                );

                // Preserve existing administrator edits on later runs.

                if (!$project->wasRecentlyCreated) {
                    continue;
                }

                $project->technologies()->sync(
                    array_values(array_unique($matchedIds))
                );

                $study = $caseStudyMap[$record['slug']] ?? [];

                $project->caseStudy()->create([

                    'overview' =>
                        $study['overview'] ?? $record['description'],

                    'problem_statement' =>
                        $study['problemStatement'] ?? null,

                    'proposed_solution' =>
                        $study['proposedSolution'] ?? null,

                    'project_type' =>
                        $study['projectType'] ?? null,

                    'role' => $study['role'] ?? null,

                    'features' => $study['features'] ?? [],

                    'architecture' => $study['architecture'] ?? [],

                    'database_entities' =>
                        $study['databaseEntities'] ?? [],

                    'design_patterns' =>
                        $study['designPatterns'] ?? [],

                    'challenges' => $study['challenges'] ?? [],

                    'security_practices' =>
                        $study['securityPractices'] ?? [],

                    'learning_outcomes' =>
                        $study['learningOutcomes'] ?? [],
                ]);

                foreach ($study['screenshots'] ?? [] as $order => $image) {

                    if (empty($image['image'])) {
                        continue;
                    }

                    $project->images()->create([
                        'image' => $image['image'],
                        'caption' => $image['caption'] ?? null,
                        'sort_order' => $order,
                    ]);
                }
            }
        });

        $this->command?->info(
            'Portfolio projects and case studies initialized.'
        );
    }
}