<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveProjectRequest;
use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\Technology;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class ProjectController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([

            'search' => [
                'nullable', 'string', 'max:100',
            ],

            'category_id' => [
                'nullable',
                'integer',
                'exists:project_categories,id',
            ],

            'publication_status' => [
                'nullable',
                'in:draft,published,archived',
            ],

            'development_status' => [
                'nullable',
                'in:completed,in-development,planned',
            ],
        ]);

        $query = Project::query()
            ->with([
                'category',
                'technologies',
            ]);

        if (!empty($filters['search'])) {

            $search = $filters['search'];

            $query->where(function ($builder) use ($search) {

                $builder
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        foreach ([
            'category_id',
            'publication_status',
            'development_status',
        ] as $field) {

            if (!empty($filters[$field])) {

                $query->where(
                    $field,
                    $filters[$field]
                );
            }
        }

        return response()->json([

            'projects' => $query
                ->ordered()
                ->paginate(20)
                ->withQueryString(),

            'categories' =>
                ProjectCategory::orderBy('sort_order')->get(),

            'technologies' =>
                Technology::ordered()->get(),

        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    public function store(
        SaveProjectRequest $request
    ): JsonResponse {

        $data = $request->validated();

        $project = DB::transaction(function () use ($data) {

            $projectData = Arr::except($data, [
                'technology_ids',
                'case_study',
                'screenshots',
            ]);

            $projectData['published_at'] =
                $data['publication_status'] === 'published'
                    ? now()
                    : null;

            $project = Project::create($projectData);

            $project->technologies()->sync(
                $data['technology_ids']
            );

            $project->caseStudy()->create(
                $data['case_study'] ?? [
                    'overview' => $project->description,
                ]
            );

            $this->syncScreenshots($project, $data);

            return $project;
        });

        return response()->json([

            'message' => 'Project created successfully.',

            'project' => $project->load([
                'category',
                'technologies',
                'caseStudy',
                'images',
            ]),

        ], 201);
    }

    public function show(Project $project): JsonResponse
    {
        return response()->json([

            'project' => $project->load([
                'category',
                'technologies',
                'caseStudy',
                'images',
            ]),

        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    public function update(
        SaveProjectRequest $request,
        Project $project
    ): JsonResponse {

        $data = $request->validated();

        $project = DB::transaction(
            function () use ($data, $project) {

                $project = Project::query()
                    ->lockForUpdate()
                    ->findOrFail($project->id);

                $projectData = Arr::except($data, [
                    'technology_ids',
                    'case_study',
                'screenshots',
                ]);

                if ($data['publication_status'] === 'published') {

                    $projectData['published_at'] =
                        $project->publication_status === 'published'
                            ? ($project->published_at ?? now())
                            : now();

                } else {

                    $projectData['published_at'] = null;
                }

                $project->update($projectData);

                $project->technologies()->sync(
                    $data['technology_ids']
                );

                if (isset($data['case_study'])) {

                    $project->caseStudy()->updateOrCreate(
                        [],
                        $data['case_study']
                    );
                }

                $this->syncScreenshots($project, $data);

                return $project;
            }
        );

        return response()->json([

            'message' => 'Project updated successfully.',

            'project' => $project->load([
                'category',
                'technologies',
                'caseStudy',
                'images',
            ]),

        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->delete();

        return response()->json([

            'message' =>
                'Project removed from the public portfolio.',

        ]);
    }

    public function trash(): JsonResponse
    {
        return response()->json([

            'projects' => Project::onlyTrashed()
                ->with('category')
                ->latest('deleted_at')
                ->paginate(20),

        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    public function restore(int $id): JsonResponse
    {
        $project = Project::onlyTrashed()
            ->findOrFail($id);

        DB::transaction(function () use ($project) {

            $project->publication_status = 'draft';

            $project->published_at = null;

            $project->restore();
        });

        return response()->json([

            'message' =>
                'Project restored as a draft.',

            'project' => $project,
        ]);
    }
    private function syncScreenshots(Project $project, array $data): void
    {
        if (!array_key_exists('screenshots', $data)) return;
        $project->images()->delete();
        foreach ($data['screenshots'] as $index => $image) {
            $project->images()->create(['image'=>$image['image'],'caption'=>$image['caption']??null,'sort_order'=>$index]);
        }
    }
}