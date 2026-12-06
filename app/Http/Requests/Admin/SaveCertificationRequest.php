<?php

namespace App\Http\Requests\Admin;

use App\Models\Certification;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCertificationRequest extends FormRequest
{
    /* =========================================
       ADMINISTRATOR AUTHORIZATION
    ========================================= */

    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /* =========================================
       CERTIFICATION VALIDATION RULES
    ========================================= */

    public function rules(): array
    {
        $certification = $this->route('certification');

        $uniqueSlug = Rule::unique(
            'certifications',
            'slug'
        );

        if ($certification instanceof Certification) {

            $uniqueSlug->ignore($certification->id);
        }

        return [
            'image' => ['sometimes', 'nullable', 'string', 'max:255', \App\Services\PublicMedia::imageRule()],
            'issuer_logo' => ['sometimes', 'nullable', 'string', 'max:255', \App\Services\PublicMedia::imageRule()],


            'category_id' => [
                'required',
                'integer',
                'exists:certification_categories,id',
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

            'issuer' => [
                'required',
                'string',
                'max:255',
            ],

            'description' => [
                'required',
                'string',
                'max:10000',
            ],

            'issue_date' => [
                'nullable',
                'date_format:Y-m',
            ],

            'expiration_date' => [
                'nullable',
                'date_format:Y-m',

                function ($attribute, $value, $fail) {

                    $issueDate = $this->input('issue_date');

                    if (
                        is_string($value)
                        && is_string($issueDate)
                        && preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $issueDate)
                        && $value < $issueDate
                    ) {

                        $fail(
                            'Expiration date must not be before the issue date.'
                        );
                    }
                },
            ],

            'credential_id' => [
                'nullable',
                'string',
                'max:255',
            ],

            'credential_url' => [
                'nullable',
                'url:http,https',
                'max:2048',
            ],

            'skills' => [
                'present',
                'array',
                'max:50',
            ],

            'skills.*' => [
                'required',
                'string',
                'distinct',
                'max:255',
            ],

            'featured' => [
                'required',
                'boolean',
            ],

            'is_active' => [
                'required',
                'boolean',
            ],

            'sort_order' => [
                'required',
                'integer',
                'min:0',
                'max:10000',
            ],
        ];
    }

    public function messages(): array
    {
        return [

            'slug.unique' =>
                'A certification with this slug already exists.',

            'issue_date.date_format' =>
                'The issue date must use YYYY-MM format.',

            'expiration_date.date_format' =>
                'The expiration date must use YYYY-MM format.',

            'credential_url.url' =>
                'Enter a valid HTTP or HTTPS credential URL.',
        ];
    }
}