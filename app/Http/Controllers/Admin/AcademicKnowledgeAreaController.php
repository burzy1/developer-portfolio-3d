<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveAcademicKnowledgeAreaRequest;
use App\Models\AcademicKnowledgeArea;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AcademicKnowledgeAreaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([

            'search' => [
                'nullable', 'string', 'max:100',
            ],

            'is_active' => [
                'nullable', 'boolean',
            ],
        ]);

        $query = AcademicKnowledgeArea::query();

        if (!empty($filters['search'])) {

            $search = $filters['search'];

            $query->where(function ($builder) use ($search) {

                $builder
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere(
                        'description',
                        'like',
                        "%{$search}%"
                    );
            });
        }

        if (
            array_key_exists('is_active', $filters) &&
            $filters['is_active'] !== null
        ) {
            $query->where(
                'is_active',
                $filters['is_active']
            );
        }

        return response()->json([

            'knowledge_areas' => $query
                ->ordered()
                ->paginate(20)
                ->withQueryString(),

        ])->header('Cache-Control', 'private, no-store');
    }

    public function store(
        SaveAcademicKnowledgeAreaRequest $request
    ): JsonResponse {

        $area = AcademicKnowledgeArea::create(
            $request->validated()
        );

        return response()->json([

            'message' =>
                'Academic knowledge area created successfully.',

            'knowledge_area' => $area,

        ], 201);
    }

    public function show(
        AcademicKnowledgeArea $academicKnowledgeArea
    ): JsonResponse {

        return response()->json([

            'knowledge_area' => $academicKnowledgeArea,

        ])->header('Cache-Control', 'private, no-store');
    }

    public function update(
        SaveAcademicKnowledgeAreaRequest $request,
        AcademicKnowledgeArea $academicKnowledgeArea
    ): JsonResponse {

        $academicKnowledgeArea->update(
            $request->validated()
        );

        return response()->json([

            'message' =>
                'Academic knowledge area updated successfully.',

            'knowledge_area' =>
                $academicKnowledgeArea->fresh(),
        ]);
    }

    public function destroy(
        AcademicKnowledgeArea $academicKnowledgeArea
    ): JsonResponse {

        $academicKnowledgeArea->delete();

        return response()->json([

            'message' =>
                'Academic knowledge area deleted successfully.',
        ]);
    }
}