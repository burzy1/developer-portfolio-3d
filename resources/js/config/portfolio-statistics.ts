import type { PortfolioStat } from '@/types/portfolio';

/* PROFESSIONAL STATISTICS INTERFACE */

export interface ProfessionalStatistic extends PortfolioStat {
    icon: string;
    description: string;
    verified: boolean;
}

/* SEMESTER SUFFIX */

function getOrdinalSuffix(value: number): string {

    const lastTwoDigits = value % 100;

    if (
        lastTwoDigits >= 11 &&
        lastTwoDigits <= 13
    ) {
        return 'th';
    }

    switch (value % 10) {

        case 1:
            return 'st';

        case 2:
            return 'nd';

        case 3:
            return 'rd';

        default:
            return 'th';
    }
}

/* COMPLETE DYNAMIC STATISTICS */

export function getPortfolioStatistics(
    technologyCount: number,
    projectCount: number,
    certificationCount: number,
    currentSemester: number | null,
): ProfessionalStatistic[] {

    return [

        {
            id: 1,

            label: 'Projects Developed',

            value: projectCount,

            icon: 'projects',

            description: 'Practical software solutions',

            verified: true,
        },

        {
            id: 2,

            label: 'Technologies',

            value: technologyCount,

            icon: 'technologies',

            description: 'Development and learning',

            verified: true,
        },

        {
            id: 3,

            label: 'Certifications',

            value: certificationCount,

            icon: 'certifications',

            description: 'Professional learning credentials',

            verified: true,
        },

        {
            id: 4,

            label: 'Current Semester',

            value: currentSemester ?? 0,

            suffix: currentSemester !== null
                ? getOrdinalSuffix(currentSemester)
                : '',

            icon: 'education',

            description: 'Software Engineering',

            verified: currentSemester !== null,
        },

    ];
}