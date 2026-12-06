<?php

namespace App\Http\Requests\Admin;

use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        $project = $this->route('project');

        $uniqueSlug = Rule::unique('projects', 'slug');

        if ($project instanceof Project) {
            $uniqueSlug->ignore($project->id);
        }

        return [
            'image' => ['sometimes', 'nullable', 'string', 'max:255', \App\Services\PublicMedia::imageRule()],
            'screenshots' => ['sometimes','array','max:30'],
            'screenshots.*' => ['required','array:image,caption'],
            'screenshots.*.image' => ['required','string','max:255', \App\Services\PublicMedia::imageRule()],
            'screenshots.*.caption' => ['nullable','string','max:255'],


            'category_id' => [
                'required',
                'integer',
                'exists:project_categories,id',
            ],

            'title' => [
                'required',
                'string',
                'max:255',
            ],

            'slug' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                $uniqueSlug,
            ],

            'description' => [
                'required',
                'string',
                'max:10000',
            ],

            'github_url' => [
                'nullable',
                'url:http,https',
                'max:2048',
            ],

            'live_url' => [
                'nullable',
                'url:http,https',
                'max:2048',
            ],

            'development_status' => [
                'required',
                Rule::in(Project::DEVELOPMENT_STATUSES),
            ],

            'publication_status' => [
                'required',
                Rule::in(Project::PUBLICATION_STATUSES),
            ],

            'featured' => [
                'required',
                'boolean',
            ],

            'sort_order' => [
                'required',
                'integer',
                'min:0',
                'max:10000',
            ],

            'technology_ids' => [
                'present',
                'array',
                'max:100',
            ],

            'technology_ids.*' => [
                'integer',
                'distinct',
                'exists:technologies,id',
            ],

            'additional_technologies' => [
                'nullable',
                'array',
                'max:50',
            ],

            'additional_technologies.*' => [
                'string',
                'distinct',
                'max:100',
            ],

            /* CASE STUDY */

            'case_study' => [
                'sometimes',
                'array:overview,problem_statement,proposed_solution,project_type,role,features,architecture,database_entities,design_patterns,challenges,security_practices,learning_outcomes',
            ],

            'case_study.overview' => [
                'required_with:case_study',
                'string',
                'max:20000',
            ],

            'case_study.problem_statement' => [
                'nullable', 'string', 'max:20000',
            ],

            'case_study.proposed_solution' => [
                'nullable', 'string', 'max:20000',
            ],

            'case_study.project_type' => [
                'nullable', 'string', 'max:255',
            ],

            'case_study.role' => [
                'nullable', 'string', 'max:255',
            ],

            'case_study.features' => [
                'sometimes', 'array', 'max:50',
            ],

            'case_study.features.*' => [
                'array:id,title,description,icon',
            ],

            'case_study.features.*.id' => [
                'required', 'integer', 'distinct',
            ],

            'case_study.features.*.title' => [
                'required', 'string', 'max:255',
            ],

            'case_study.features.*.description' => [
                'required', 'string', 'max:5000',
            ],

            'case_study.features.*.icon' => [
                'required', 'string', 'max:100',
            ],

            'case_study.architecture' => [
                'sometimes', 'array', 'max:50',
            ],

            'case_study.architecture.*' => [
                'array:id,title,description,technologies',
            ],

            'case_study.architecture.*.id' => [
                'required', 'integer', 'distinct',
            ],

            'case_study.architecture.*.title' => [
                'required', 'string', 'max:255',
            ],

            'case_study.architecture.*.description' => [
                'required', 'string', 'max:5000',
            ],

            'case_study.architecture.*.technologies' => [
                'present', 'array', 'max:30',
            ],

            'case_study.architecture.*.technologies.*' => [
                'string', 'max:100',
            ],

            'case_study.challenges' => [
                'sometimes', 'array', 'max:50',
            ],

            'case_study.challenges.*' => [
                'array:id,challenge,solution',
            ],

            'case_study.challenges.*.id' => [
                'required', 'integer', 'distinct',
            ],

            'case_study.challenges.*.challenge' => [
                'required', 'string', 'max:5000',
            ],

            'case_study.challenges.*.solution' => [
                'required', 'string', 'max:5000',
            ],

            'case_study.database_entities' => [
                'sometimes', 'array', 'max:100',
            ],

            'case_study.database_entities.*' => [
                'string', 'max:255',
            ],

            'case_study.design_patterns' => [
                'sometimes', 'array', 'max:50',
            ],

            'case_study.design_patterns.*' => [
                'string', 'max:255',
            ],

            'case_study.security_practices' => [
                'sometimes', 'array', 'max:50',
            ],

            'case_study.security_practices.*' => [
                'string', 'max:5000',
            ],

            'case_study.learning_outcomes' => [
                'sometimes', 'array', 'max:50',
            ],

            'case_study.learning_outcomes.*' => [
                'string', 'max:5000',
            ],
        ];
    }
}