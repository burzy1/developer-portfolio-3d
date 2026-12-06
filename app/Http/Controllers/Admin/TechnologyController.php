<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveTechnologyRequest;
use App\Models\Technology;
use App\Models\TechnologyCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TechnologyController extends Controller
{
    /* =========================================
       LIST TECHNOLOGIES
    ========================================= */

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([

            'search' => [
                'nullable',
                'string',
                'max:100',
            ],

            'category_id' => [
                'nullable',
                'integer',
                'exists:technology_categories,id',
            ],

            'status' => [
                'nullable',
                'in:learning,practicing',
            ],

            'is_active' => [
                'nullable',
                'boolean',
            ],
        ]);

        $query = Technology::query()
            ->with('category');

        if (!empty($filters['search'])) {

            $search = $filters['search'];

            $query->where(function ($builder) use ($search) {

                $builder

                    ->where(
                        'name',
                        'like',
                        "%{$search}%"
                    )

                    ->orWhere(
                        'description',
                        'like',
                        "%{$search}%"
                    );
            });
        }

        if (!empty($filters['category_id'])) {

            $query->where(
                'category_id',
                $filters['category_id']
            );
        }

        if (!empty($filters['status'])) {

            $query->where(
                'status',
                $filters['status']
            );
        }

        if (
            array_key_exists('is_active', $filters)
            && $filters['is_active'] !== null
        ) {

            $query->where(
                'is_active',
                $filters['is_active']
            );
        }

        return response()->json([

            'technologies' => $query
                ->ordered()
                ->paginate(20)
                ->withQueryString(),

            'categories' => TechnologyCategory::query()
                ->orderBy('sort_order')
                ->get(),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* =========================================
       CREATE TECHNOLOGY
    ========================================= */

    public function store(
        SaveTechnologyRequest $request
    ): JsonResponse {

        $technology = Technology::create(
            $request->validated()
        );

        return response()->json([

            'message' =>
                'Technology created successfully.',

            'technology' =>
                $technology->load('category'),

        ], 201);
    }

    /* =========================================
       RETRIEVE TECHNOLOGY
    ========================================= */

    public function show(
        Technology $technology
    ): JsonResponse {

        return response()->json([

            'technology' =>
                $technology->load('category'),

        ])->header('Cache-Control', 'private, no-store');
    }

    /* =========================================
       UPDATE TECHNOLOGY
    ========================================= */

    public function update(
        SaveTechnologyRequest $request,
        Technology $technology
    ): JsonResponse {

        $technology->update(
            $request->validated()
        );

        return response()->json([

            'message' =>
                'Technology updated successfully.',

            'technology' =>
                $technology->fresh()->load('category'),

        ]);
    }

    /* =========================================
       DELETE TECHNOLOGY
    ========================================= */

        public function destroy(
            Technology $technology
        ): JsonResponse {

            if ($technology->projects()->withTrashed()->exists()) {

                return response()->json([
                    'message' =>
                        'This technology belongs to existing projects. Deactivate it instead.',
                ], 409);
            }

            $technology->delete();

            return response()->json([
                'message' => 'Technology deleted successfully.',
            ]);
            }
}