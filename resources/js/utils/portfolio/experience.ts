import type {
    ExperienceType,
    ExperienceStatus,
} from '@/types/portfolio';

/* =========================================
   EXPERIENCE TYPE LABELS
========================================= */

export const experienceTypeLabels:
    Record<ExperienceType, string> = {

    'full-time': 'Full-Time Employment',

    'part-time': 'Part-Time Employment',

    internship: 'Internship',

    freelance: 'Freelance',

    independent: 'Independent Development',

    academic: 'Academic Development',

    volunteer: 'Volunteer',
};

/* =========================================
   EXPERIENCE STATUS LABELS
========================================= */

export const experienceStatusLabels:
    Record<ExperienceStatus, string> = {

    ongoing: 'Ongoing',

    completed: 'Completed',

    unspecified: 'Status Not Specified',
};

/* =========================================
   FORMAT EXPERIENCE DATE
========================================= */

export function formatExperienceDate(
    date: string | null,
): string | null {

    if (!date) {
        return null;
    }

    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(
        date.slice(0, 7),
    );

    if (!match) {
        return null;
    }

    const year = Number(match[1]);

    const month = Number(match[2]) - 1;

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(
        new Date(Date.UTC(year, month, 1)),
    );
}

/* =========================================
   FORMAT EXPERIENCE PERIOD
========================================= */

export function getExperiencePeriod(
    startDate: string | null,
    endDate: string | null,
    status: ExperienceStatus,
): string | null {

    const start = formatExperienceDate(startDate);

    const end = formatExperienceDate(endDate);

    if (start && status === 'ongoing') {
        return `${start} — Present`;
    }

    if (start && end) {
        return `${start} — ${end}`;
    }

    return start ?? end;
}