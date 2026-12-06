<?php

namespace App\Services;

use App\Models\Certification;
use App\Models\CertificationCategory;

class PortfolioCertificationService
{
    /* =========================================
       RETRIEVE PUBLIC CERTIFICATIONS
    ========================================= */

    public function getPublicCertifications(): array
    {
        return Certification::query()

            ->active()
            ->ordered()
            ->with('category:id,slug')
            ->get()
            ->map(fn (Certification $certification) =>
                $this->transformCertification($certification)
            )
            ->values()
            ->all();
    }

    /* =========================================
       TRANSFORM CERTIFICATION DATA
    ========================================= */

    public function transformCertification(
        Certification $certification
    ): array {

        return [

            'id' => $certification->id,
            'title' => $certification->title,
            'slug' => $certification->slug,
            'issuer' => $certification->issuer,
            'description' => $certification->description,
            'category' => $certification->category->slug,
            'image' => PublicMedia::imageUrl($certification->image),
            'issueDate' => $certification->issue_date,
            'expirationDate' => $certification->expiration_date,
            'credentialId' => $certification->credential_id,
            'credentialUrl' => $certification->credential_url,
            'skills' => $certification->skills ?? [],
            'issuerLogo' => PublicMedia::imageUrl($certification->issuer_logo),
            'featured' => $certification->featured,
            'isPlaceholder' => false,
            'validityStatus' =>
                $certification->getValidityStatus(),
        ];
    }

    /* =========================================
       RETRIEVE CERTIFICATION CATEGORIES
    ========================================= */

    public function getPublicCategories(): array
    {
        return CertificationCategory::query()

            ->whereHas(
                'certifications',
                fn ($query) => $query->active()
            )

            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($category) => [
                'label' => $category->name,
                'value' => $category->slug,
            ])

            ->values()
            ->all();
    }
}