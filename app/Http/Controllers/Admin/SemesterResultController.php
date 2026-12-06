<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveSemesterResultRequest;
use App\Models\Education;
use App\Models\SemesterResult;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SemesterResultController extends Controller
{
    /* LIST SEMESTER RESULTS */

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([

            'education_id' => [
                'nullable',
                'integer',
                'exists:educations,id',
            ],

            'status' => [
                'nullable',
                'in:completed,in-progress,upcoming',
            ],
        ]);

        $query = SemesterResult::query()

            ->whereHas('education')

            ->with('education:id,qualification,institution');

        foreach (['education_id', 'status'] as $field) {

            if (!empty($filters[$field])) {

                $query->where(
                    $field,
                    $filters[$field]
                );
            }
        }

        return response()->json([

            'semesters' => $query
                ->orderBy('education_id')
                ->orderBy('semester')
                ->paginate(30)
                ->withQueryString(),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* CREATE SEMESTER */

    public function store(
        SaveSemesterResultRequest $request
    ): JsonResponse {

        $data = $request->validated();

        $result = DB::transaction(function () use ($data) {

            $education = Education::query()
                ->lockForUpdate()
                ->findOrFail($data['education_id']);

            $this->checkSemesterLimit(
                $education,
                $data['semester']
            );

            return $education
                ->semesterResults()
                ->create($data);
        });

        return response()->json([

            'message' =>
                'Semester result created successfully.',

            'semester' => $result,

        ], 201);
    }

    /* VIEW SEMESTER */

    public function show(
        SemesterResult $semesterResult
    ): JsonResponse {

        return response()->json([

            'semester' =>
                $semesterResult->load('education'),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* UPDATE SEMESTER */

    public function update(
        SaveSemesterResultRequest $request,
        SemesterResult $semesterResult
    ): JsonResponse {

        $data = $request->validated();

        if (
            (int) $data['education_id'] !==
            $semesterResult->education_id
        ) {
            throw ValidationException::withMessages([
                'education_id' =>
                    'An existing semester cannot change its degree.',
            ]);
        }

        DB::transaction(
            function () use ($data, $semesterResult) {

                $education = Education::query()
                    ->lockForUpdate()
                    ->findOrFail($data['education_id']);

                $this->checkSemesterLimit(
                    $education,
                    $data['semester']
                );

                $semesterResult->update($data);
            }
        );

        return response()->json([

            'message' =>
                'Semester result updated successfully.',

            'semester' => $semesterResult->fresh(),
        ]);
    }

    /* DELETE SEMESTER */

    public function destroy(
        SemesterResult $semesterResult
    ): JsonResponse {

        $semesterResult->delete();

        return response()->json([

            'message' =>
                'Semester result deleted successfully.',
        ]);
    }

    /* DEGREE LIMIT VALIDATION */

    private function checkSemesterLimit(
        Education $education,
        int $semester
    ): void {

        if (
            !$education->total_semesters ||
            $semester > $education->total_semesters
        ) {
            throw ValidationException::withMessages([
                'semester' =>
                    'Semester exceeds the degree duration.',
            ]);
        }
    }
}