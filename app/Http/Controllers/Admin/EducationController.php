<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveEducationRequest;
use App\Models\Education;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class EducationController extends Controller
{
    /* LIST EDUCATION */

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([

            'search' => [
                'nullable', 'string', 'max:100',
            ],

            'level' => [
                'nullable',
                Rule::in(Education::LEVELS),
            ],

            'status' => [
                'nullable',
                Rule::in(Education::STATUSES),
            ],

            'is_active' => [
                'nullable', 'boolean',
            ],
        ]);

        $query = Education::query()
            ->withCount('semesterResults');

        if (!empty($filters['search'])) {

            $search = $filters['search'];

            $query->where(function ($builder) use ($search) {

                $builder
                    ->where(
                        'qualification',
                        'like',
                        "%{$search}%"
                    )
                    ->orWhere(
                        'institution',
                        'like',
                        "%{$search}%"
                    );
            });
        }

        foreach (['level', 'status', 'is_active'] as $field) {

            if (
                array_key_exists($field, $filters) &&
                $filters[$field] !== null
            ) {
                $query->where($field, $filters[$field]);
            }
        }

        return response()->json([

            'educations' => $query
                ->ordered()
                ->paginate(20)
                ->withQueryString(),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* CREATE EDUCATION */

    public function store(
        SaveEducationRequest $request
    ): JsonResponse {

        $education = Education::create(
            $request->validated()
        );

        return response()->json([

            'message' =>
                'Education record created successfully.',

            'education' => $education,

        ], 201);
    }

    /* VIEW EDUCATION */

    public function show(Education $education): JsonResponse
    {
        return response()->json([

            'education' =>
                $education->load('semesterResults'),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* UPDATE EDUCATION */

    public function update(
        SaveEducationRequest $request,
        Education $education
    ): JsonResponse {

        $data = $request->validated();

        $education = DB::transaction(
            function () use ($education, $data) {

                $education = Education::query()
                    ->lockForUpdate()
                    ->findOrFail($education->id);

                $highestSemester = $education
                    ->semesterResults()
                    ->max('semester');

                if (
                    $highestSemester !== null &&
                    (
                        $data['total_semesters'] === null ||
                        $data['total_semesters'] < $highestSemester
                    )
                ) {
                    throw ValidationException::withMessages([
                        'total_semesters' =>
                            'Existing semester records exceed this limit.',
                    ]);
                }

                $education->update($data);

                return $education;
            }
        );

        return response()->json([

            'message' =>
                'Education record updated successfully.',

            'education' => $education->fresh(),
        ]);
    }

    /* SOFT DELETE EDUCATION */

    public function destroy(Education $education): JsonResponse
    {
        $education->delete();

        return response()->json([

            'message' =>
                'Education record moved to the recycle bin.',
        ]);
    }

    /* RECYCLE BIN */

    public function trash(): JsonResponse
    {
        return response()->json([

            'educations' => Education::onlyTrashed()
                ->withCount('semesterResults')
                ->latest('deleted_at')
                ->paginate(20),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* RESTORE EDUCATION */

    public function restore(int $id): JsonResponse
    {
        $education = Education::onlyTrashed()
            ->findOrFail($id);

        $education->is_active = false;

        $education->restore();

        return response()->json([

            'message' =>
                'Education record restored as inactive.',

            'education' => $education,
        ]);
    }
}