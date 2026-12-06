<?php

namespace Database\Seeders;

use App\Models\Education;
use App\Models\AcademicKnowledgeArea;
use App\Models\SemesterResult;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class EducationSeeder extends Seeder
{
    private function readData(string $filename): array
    {
        return json_decode(
            File::get(database_path('data/'.$filename)),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    }

    public function run(): void
    {
        $educations = $this->readData('education.json');
        $semesters = $this->readData('semesters.json');
        $knowledgeAreas = $this->readData('academic-knowledge.json');

        /* VALIDATE IMPORTED EDUCATION DATA */

        Validator::make(
            ['records' => $educations],
            [
                'records' => ['required', 'array', 'min:1'],
                
                'records.*.level' => [
                    'required',
                    Rule::in(Education::LEVELS),
                ],

                'records.*.qualification' => [
                    'required', 'string', 'max:255',
                ],

                'records.*.institution' => [
                    'required', 'string', 'max:255',
                ],

                'records.*.fieldOfStudy' => [
                    'required', 'string', 'max:255',
                ],

                'records.*.status' => [
                    'required',
                    Rule::in(Education::STATUSES),
                ],

                'records.*.semester' => [
                    'nullable', 'integer', 'min:1', 'max:30',
                ],

                'records.*.totalSemesters' => [
                    'nullable', 'integer', 'min:1', 'max:30',
                ],

                'records.*.description' => [
                    'required', 'string',
                ],

                'records.*.result' => [
                    'nullable', 'array',
                ],

                'records.*.result.type' => [
                    'required_with:records.*.result',
                    Rule::in(Education::RESULT_TYPES),
                ],

                'records.*.result.obtained' => [
                    'required_with:records.*.result',
                    'numeric', 'min:0',
                ],

                'records.*.result.total' => [
                    'required_with:records.*.result',
                    'numeric', 'gt:0',
                ],

                'records.*.coursework' => [
                    'present', 'array',
                ],

                'records.*.coursework.*' => [
                    'string', 'max:255',
                ],

                'records.*.achievements' => [
                    'present', 'array',
                ],

                'records.*.achievements.*' => [
                    'string', 'max:5000',
                ],
            ]
        )->validate();

        /* VALIDATE SEMESTER DATA */

        Validator::make(
            ['records' => $semesters],
            [
                'records' => ['required', 'array'],

                'records.*.semester' => [
                    'required', 'integer',
                    'min:1', 'max:30', 'distinct',
                ],

                'records.*.gpa' => [
                    'nullable', 'numeric', 'between:0,4',
                ],

                'records.*.cgpa' => [
                    'nullable', 'numeric', 'between:0,4',
                ],

                'records.*.status' => [
                    'required',
                    Rule::in(SemesterResult::STATUSES),
                ],
            ]
        )->validate();

        /* VALIDATE ACADEMIC KNOWLEDGE */

        Validator::make(
            ['records' => $knowledgeAreas],
            [
                'records' => ['required', 'array'],

                'records.*.title' => [
                    'required', 'string', 'max:255',
                ],

                'records.*.description' => [
                    'required', 'string',
                ],

                'records.*.icon' => [
                    'required', 'string', 'max:100',
                ],

                'records.*.subjects' => [
                    'present', 'array',
                ],

                'records.*.subjects.*' => [
                    'string', 'max:255',
                ],
            ]
        )->validate();

        DB::transaction(function () use (
            $educations,
            $semesters,
            $knowledgeAreas
        ) {

            $degree = null;

            /* IMPORT EDUCATION RECORDS */

            foreach ($educations as $index => $record) {

                $result = $record['result'] ?? null;

                if (
                    $result &&
                    $result['obtained'] > $result['total']
                ) {
                    throw new \RuntimeException(
                        'Academic result exceeds total marks.'
                    );
                }

                if (
                    isset(
                        $record['semester'],
                        $record['totalSemesters']
                    ) &&
                    $record['semester'] > $record['totalSemesters']
                ) {
                    throw new \RuntimeException(
                        'Current semester exceeds total semesters.'
                    );
                }

                $education = Education::withTrashed()
                    ->firstOrCreate(

                        [
                            'level' => $record['level'],
                            'qualification' =>
                                $record['qualification'],
                            'institution' =>
                                $record['institution'],
                        ],

                        [
                            'board' =>
                                $record['board'] ?? null,
                            'location' =>
                                $record['location'] ?? null,
                            'field_of_study' =>
                                $record['fieldOfStudy'],
                            'start_year' =>
                                $record['startYear'] ?? null,
                            'end_year' =>
                                $record['endYear'] ?? null,
                            'status' => $record['status'],
                            'semester' =>
                                $record['semester'] ?? null,
                            'total_semesters' =>
                                $record['totalSemesters'] ?? null,
                            'result_type' =>
                                $result['type'] ?? null,
                            'result_obtained' =>
                                $result['obtained'] ?? null,
                            'result_total' =>
                                $result['total'] ?? null,
                            'logo' =>
                                $record['logo'] ?? null,
                            'description' =>
                                $record['description'],
                            'coursework' =>
                                $record['coursework'],
                            'achievements' =>
                                $record['achievements'],
                            'is_active' => true,
                            'sort_order' => $index + 1,
                        ]
                    );

                if (
                    $record['level'] === 'bachelor' &&
                    $record['status'] === 'in-progress'
                ) {
                    $degree = $education;
                }
            }

            /* IMPORT SEMESTER RECORDS */

            if (!$degree) {
                throw new \RuntimeException(
                    'Current bachelor degree was not found.'
                );
            }

            if (!$degree->trashed()) {

                foreach ($semesters as $record) {

                    if (
                        $degree->total_semesters === null ||
                        $record['semester'] > $degree->total_semesters
                    ) {
                        throw new \RuntimeException(
                            'Invalid semester for current degree.'
                        );
                    }

                    $degree->semesterResults()->firstOrCreate(

                        [
                            'semester' => $record['semester'],
                        ],

                        [
                            'gpa' => $record['gpa'] ?? null,
                            'cgpa' => $record['cgpa'] ?? null,
                            'status' => $record['status'],
                            'is_active' => true,
                        ]
                    );
                }
            }

            /* IMPORT ACADEMIC KNOWLEDGE AREAS */

            foreach ($knowledgeAreas as $index => $record) {

                AcademicKnowledgeArea::firstOrCreate(

                    ['title' => $record['title']],

                    [
                        'description' => $record['description'],
                        'icon' => $record['icon'],
                        'subjects' => $record['subjects'],
                        'is_active' => true,
                        'sort_order' => $index + 1,
                    ]
                );
            }
        });

        $this->command?->info(
            'Education, semester results and academic knowledge initialized.'
        );
    }
}