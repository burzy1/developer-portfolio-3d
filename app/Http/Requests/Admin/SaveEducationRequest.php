<?php

namespace App\Http\Requests\Admin;

use App\Models\Education;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveEducationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        return [
            'logo' => ['sometimes', 'nullable', 'string', 'max:255', \App\Services\PublicMedia::imageRule()],


            'level' => [
                'required',
                Rule::in(Education::LEVELS),
            ],

            'qualification' => [
                'required', 'string', 'max:255',
            ],

            'institution' => [
                'required', 'string', 'max:255',
            ],

            'board' => [
                'present', 'nullable', 'string', 'max:255',
            ],

            'location' => [
                'present', 'nullable', 'string', 'max:255',
            ],

            'field_of_study' => [
                'required', 'string', 'max:255',
            ],

            'start_year' => [
                'present', 'nullable',
                'integer', 'between:1900,2100',
            ],

            'end_year' => [
                'present', 'nullable',
                'integer', 'between:1900,2100',
            ],

            'status' => [
                'required',
                Rule::in(Education::STATUSES),
            ],

            'semester' => [
                'present', 'nullable',
                'integer', 'between:1,30',
                'required_with:total_semesters',
            ],

            'total_semesters' => [
                'present', 'nullable',
                'integer', 'between:1,30',
                'required_with:semester',
            ],

            'result_type' => [
                'present',
                'nullable',
                'required_with:result_obtained,result_total',
                Rule::in(Education::RESULT_TYPES),
            ],

            'result_obtained' => [
                'present',
                'nullable',
                'required_with:result_type,result_total',
                'numeric',
                'between:0,999999.99',
            ],

            'result_total' => [
                'present',
                'nullable',
                'required_with:result_type,result_obtained',
                'numeric',
                'gt:0',
                'max:999999.99',
            ],

            'description' => [
                'required', 'string', 'max:20000',
            ],

            'coursework' => [
                'present', 'array', 'max:100',
            ],

            'coursework.*' => [
                'string', 'max:255', 'distinct',
            ],

            'achievements' => [
                'present', 'array', 'max:100',
            ],

            'achievements.*' => [
                'string', 'max:5000',
            ],

            'is_active' => [
                'required', 'boolean',
            ],

            'sort_order' => [
                'required', 'integer',
                'between:0,10000',
            ],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {

            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $startYear = $this->input('start_year');
            $endYear = $this->input('end_year');

            if (
                $startYear !== null &&
                $endYear !== null &&
                $endYear < $startYear
            ) {
                $validator->errors()->add(
                    'end_year',
                    'End year cannot be before start year.'
                );
            }

            $semester = $this->input('semester');
            $totalSemesters = $this->input('total_semesters');

            if (
                $semester !== null &&
                $totalSemesters !== null &&
                $semester > $totalSemesters
            ) {
                $validator->errors()->add(
                    'semester',
                    'Current semester cannot exceed total semesters.'
                );
            }

            $obtained = $this->input('result_obtained');
            $total = $this->input('result_total');

            if (
                $obtained !== null &&
                $total !== null &&
                $obtained > $total
            ) {
                $validator->errors()->add(
                    'result_obtained',
                    'Obtained result cannot exceed total result.'
                );
            }
        });
    }
}