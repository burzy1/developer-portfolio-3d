<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveCertificationRequest;
use App\Models\Certification;
use App\Models\CertificationCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CertificationController extends Controller
{
    /* =========================================
       LIST AND FILTER CERTIFICATIONS
    ========================================= */

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([

            'search' => [
                'nullable', 'string', 'max:100',
            ],

            'category_id' => [
                'nullable',
                'integer',
                'exists:certification_categories,id',
            ],

            'is_active' => [
                'nullable', 'boolean',
            ],

            'featured' => [
                'nullable', 'boolean',
            ],

            'validity' => [
                'nullable',
                'in:active,expired,unknown',
            ],
        ]);

        $query = Certification::query()
            ->with('category');

        /* SEARCH */

        if (!empty($filters['search'])) {

            $search = $filters['search'];

            $query->where(function ($builder) use ($search) {

                $builder

                    ->where('title', 'like', "%{$search}%")

                    ->orWhere('issuer', 'like', "%{$search}%")

                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        /* CATEGORY FILTER */

        if (!empty($filters['category_id'])) {

            $query->where(
                'category_id',
                $filters['category_id']
            );
        }

        /* VISIBILITY AND FEATURED FILTERS */

        foreach (['is_active', 'featured'] as $field) {

            if (
                array_key_exists($field, $filters)
                && $filters[$field] !== null
            ) {

                $query->where(
                    $field,
                    $filters[$field]
                );
            }
        }

        /* VALIDITY FILTER */

        $currentMonth = now()->format('Y-m');

        if (!empty($filters['validity'])) {

            if ($filters['validity'] === 'active') {

                $query
                    ->whereNotNull('expiration_date')
                    ->where('expiration_date', '>=', $currentMonth)
                    ->where(function ($builder) use ($currentMonth) {

                        $builder
                            ->whereNull('issue_date')
                            ->orWhere('issue_date', '<=', $currentMonth);
                    });
            }

            if ($filters['validity'] === 'expired') {

                $query
                    ->whereNotNull('expiration_date')
                    ->where('expiration_date', '<', $currentMonth)
                    ->where(function ($builder) use ($currentMonth) {

                        $builder
                            ->whereNull('issue_date')
                            ->orWhere('issue_date', '<=', $currentMonth);
                    });
            }

            if ($filters['validity'] === 'unknown') {

                $query->where(function ($builder) use ($currentMonth) {

                    $builder
                        ->whereNull('expiration_date')
                        ->orWhere('issue_date', '>', $currentMonth);
                });
            }
        }

        $certifications = $query

            ->ordered()

            ->paginate(20)

            ->withQueryString()

            ->through(fn (Certification $certification) => [

                ...$certification->toArray(),

                'validity_status' =>
                    $certification->getValidityStatus(),
            ]);

        return response()->json([

            'certifications' => $certifications,

            'categories' =>
                CertificationCategory::orderBy('sort_order')->get(),

        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    /* =========================================
       CREATE CERTIFICATION
    ========================================= */

    public function store(
        SaveCertificationRequest $request
    ): JsonResponse {

        $certification = Certification::create(
            $request->validated()
        );

        return response()->json([

            'message' =>
                'Certification created successfully.',

            'certification' =>
                $certification->load('category'),

        ], 201);
    }

    /* =========================================
       RETRIEVE INDIVIDUAL CERTIFICATION
    ========================================= */

    public function show(
        Certification $certification
    ): JsonResponse {

        return response()->json([

            'certification' => [

                ...$certification->load('category')->toArray(),

                'validity_status' =>
                    $certification->getValidityStatus(),
            ],

        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    /* =========================================
       UPDATE CERTIFICATION
    ========================================= */

    public function update(
        SaveCertificationRequest $request,
        Certification $certification
    ): JsonResponse {

        $data = $request->validated();

        // Treat omitted optional dates as unchanged.
        $issueDate = array_key_exists('issue_date', $data)
            ? $data['issue_date']
            : $certification->issue_date;

        $expirationDate = array_key_exists('expiration_date', $data)
            ? $data['expiration_date']
            : $certification->expiration_date;

        if (
            $issueDate
            && $expirationDate
            && $expirationDate < $issueDate
        ) {

            throw \Illuminate\Validation\ValidationException::withMessages([
                'expiration_date' =>
                    'Expiration date must not be before the issue date.',
            ]);
        }

        $certification->update($data);

        return response()->json([

            'message' =>
                'Certification updated successfully.',

            'certification' =>
                $certification->fresh()->load('category'),

        ]);
    }

    /* =========================================
       SOFT DELETE CERTIFICATION
    ========================================= */

    public function destroy(
        Certification $certification
    ): JsonResponse {

        $certification->delete();

        return response()->json([

            'message' =>
                'Certification moved to the recycle bin.',
        ]);
    }

    /* =========================================
       CERTIFICATION RECYCLE BIN
    ========================================= */

    public function trash(): JsonResponse
    {
        return response()->json([

            'certifications' => Certification::onlyTrashed()

                ->with('category')

                ->latest('deleted_at')

                ->paginate(20),

        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }

    /* =========================================
       RESTORE CERTIFICATION
    ========================================= */

    public function restore(int $id): JsonResponse
    {
        $certification = Certification::onlyTrashed()
            ->findOrFail($id);

        // Restore privately until the admin activates it.
        $certification->is_active = false;
        $certification->restore();
        return response()->json([
            'message' =>
                'Certification restored successfully as inactive.',

            'certification' =>
                $certification->load('category'),
        ]);
    }
}