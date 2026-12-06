<?php

namespace App\Services;

use App\Models\Education;
use App\Models\SemesterResult;
use App\Models\AcademicKnowledgeArea;

class PortfolioEducationService
{
    /* PUBLIC EDUCATION RECORDS */

    public function getPublicEducation(): array
    {
        return Education::query()
            ->active()
            ->ordered()
            ->get()
            ->map(fn (Education $education) =>
                $this->transformEducation($education)
            )
            ->values()
            ->all();
    }

    /* EDUCATION TRANSFORMATION */

    public function transformEducation(
        Education $education
    ): array {

        $result = null;

        if (
            $education->result_type !== null &&
            $education->result_obtained !== null &&
            $education->result_total !== null
        ) {
            $result = [
                'type' => $education->result_type,
                'obtained' =>
                    (float) $education->result_obtained,
                'total' =>
                    (float) $education->result_total,
            ];
        }

        return [

            'id' => $education->id,
            'level' => $education->level,
            'qualification' => $education->qualification,
            'institution' => $education->institution,
            'board' => $education->board,
            'location' => $education->location ?? '',
            'fieldOfStudy' => $education->field_of_study,
            'startYear' => $education->start_year,
            'endYear' => $education->end_year,
            'status' => $education->status,
            'semester' => $education->semester,
            'totalSemesters' => $education->total_semesters,
            'result' => $result,
            'logo' => PublicMedia::imageUrl($education->logo),
            'description' => $education->description,
            'coursework' => $education->coursework ?? [],
            'achievements' => $education->achievements ?? [],
        ];
    }

    /* CURRENT DEGREE */

    public function getCurrentEducation(): ?array
    {
        $education = Education::query()
            ->active()
            ->currentDegree()
            ->ordered()
            ->first();

        return $education
            ? $this->transformEducation($education)
            : null;
    }

    /* PUBLIC SEMESTER HISTORY */

    public function getPublicSemesters(): array
    {
        $degree = Education::query()
            ->active()
            ->currentDegree()
            ->ordered()
            ->first();

        if (!$degree) {
            return [];
        }

        return $degree->semesterResults()
            ->active()
            ->get()
            ->map(fn (SemesterResult $result) => [

                'id' => $result->id,
                'semester' => $result->semester,
                'gpa' => $result->gpa === null
                    ? null
                    : (float) $result->gpa,

                'cgpa' => $result->cgpa === null
                    ? null
                    : (float) $result->cgpa,

                'status' => $result->status,
            ])
            ->values()
            ->all();
    }

    /* PUBLIC ACADEMIC KNOWLEDGE */

    public function getPublicKnowledgeAreas(): array
    {
        return AcademicKnowledgeArea::query()
            ->active()
            ->ordered()
            ->get()
            ->map(fn (AcademicKnowledgeArea $area) => [

                'id' => $area->id,
                'title' => $area->title,
                'description' => $area->description,
                'icon' => $area->icon,
                'subjects' => $area->subjects ?? [],
            ])
            ->values()
            ->all();
    }
}