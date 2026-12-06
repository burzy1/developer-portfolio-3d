<?php

namespace App\Http\Requests\Admin;

use App\Models\Education;
use App\Models\SemesterResult;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveSemesterResultRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        $semesterResult = $this->route('semester_result');

        $uniqueSemester = Rule::unique(
            'semester_results',
            'semester'
        )->where(
            fn ($query) => $query->where(
                'education_id',
                $this->input('education_id')
            )
        );

        if ($semesterResult instanceof SemesterResult) {
            $uniqueSemester->ignore($semesterResult->id);
        }

        return [

            'education_id' => [
                'required',
                'integer',
                Rule::exists('educations', 'id')
                    ->whereNull('deleted_at'),
            ],

            'semester' => [
                'required',
                'integer',
                'between:1,30',
                $uniqueSemester,
            ],

            'gpa' => [
                'present',
                'nullable',
                'numeric',
                'between:0,4',
            ],

            'cgpa' => [
                'present',
                'nullable',
                'numeric',
                'between:0,4',
            ],

            'status' => [
                'required',
                Rule::in(SemesterResult::STATUSES),
            ],

            'is_active' => [
                'required',
                'boolean',
            ],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {

            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $education = Education::find(
                $this->input('education_id')
            );

            if (
                !$education ||
                !$education->total_semesters ||
                $this->integer('semester') >
                    $education->total_semesters
            ) {
                $validator->errors()->add(
                    'semester',
                    'This semester is outside the selected degree.'
                );
            }

            if (
                $this->input('status') === 'upcoming' &&
                (
                    $this->input('gpa') !== null ||
                    $this->input('cgpa') !== null
                )
            ) {
                $validator->errors()->add(
                    'gpa',
                    'Upcoming semesters cannot have recorded grades.'
                );
            }
        });
    }
}