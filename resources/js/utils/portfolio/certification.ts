import type {
    PortfolioCertification,
} from '@/types/portfolio';

/* =========================================
   CERTIFICATION VALIDITY STATUS
========================================= */

export type CertificationValidity =
    | 'active'
    | 'expired'
    | 'unknown';

/* =========================================
   DETERMINE CERTIFICATION VALIDITY
========================================= */

export function getCertificationValidity(
    certification: PortfolioCertification,
): CertificationValidity {

    if (!certification.expirationDate) {
        return 'unknown';
    }

    const expirationMonth =
        certification.expirationDate.slice(0, 7);

    if (
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(expirationMonth)
    ) {
        return 'unknown';
    }

    const now = new Date();

    const currentMonth =
        `${now.getFullYear()}-${String(
            now.getMonth() + 1,
        ).padStart(2, '0')}`;

    return expirationMonth < currentMonth
        ? 'expired'
        : 'active';
}

/* =========================================
   VALIDITY STATUS LABELS
========================================= */

export const certificationValidityLabels:
    Record<CertificationValidity, string> = {

    active: 'Within Validity Period',

    expired: 'Expired',

    unknown: 'Validity Not Specified',
};