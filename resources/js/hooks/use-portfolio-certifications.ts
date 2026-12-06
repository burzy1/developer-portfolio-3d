import { usePage } from '@inertiajs/react';

import type {
    DynamicCertification,
    DynamicCertificationCategory,
} from '@/types/portfolio';

/* =========================================
   INERTIA CERTIFICATION PROPERTIES
========================================= */

interface CertificationPageProps {
    [key: string]: unknown;

    portfolioCertifications?: DynamicCertification[];

    portfolioCertificationCategories?:
        DynamicCertificationCategory[];
}

/* =========================================
   DYNAMIC CERTIFICATION HOOK
========================================= */

export default function usePortfolioCertifications() {

    const { props } =
        usePage<CertificationPageProps>();

    const certifications: DynamicCertification[] =
        props.portfolioCertifications ?? [];

    const categories: DynamicCertificationCategory[] =
        props.portfolioCertificationCategories ?? [];

    const featuredCertifications =
        certifications.filter(
            (certification) =>
                certification.featured,
        );

    const activeCertifications =
        certifications.filter(
            (certification) =>
                certification.validityStatus === 'active',
        );

    const expiredCertifications =
        certifications.filter(
            (certification) =>
                certification.validityStatus === 'expired',
        );

    const unknownCertifications =
        certifications.filter(
            (certification) =>
                certification.validityStatus === 'unknown',
        );

    return {

        certifications,

        categories,

        featuredCertifications,

        activeCertifications,

        expiredCertifications,

        unknownCertifications,

        certificationCount:
            certifications.length,

        featuredCount:
            featuredCertifications.length,

        activeCount:
            activeCertifications.length,

        expiredCount:
            expiredCertifications.length,

        unknownCount:
            unknownCertifications.length,

        isDynamic:
            Array.isArray(
                props.portfolioCertifications,
            ),
    };
}