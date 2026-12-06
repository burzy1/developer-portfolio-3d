import {
    GraduationCap,
    BookOpen,
    School,
    CalendarDays,
} from 'lucide-react';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';
/* =========================================
   ACADEMIC OVERVIEW
========================================= */

export default function AcademicOverview() {

    const {
    education: portfolioEducation,
        } = usePortfolioEducation();

    const currentDegree = portfolioEducation.find(
        (education) =>
            education.level === 'bachelor' &&
            education.status === 'in-progress',
    );

    const result = currentDegree?.result;

    const cgpa =
        result?.type === 'cgpa'
            ? result.obtained.toFixed(2)
            : '—';

    const cgpaScale =
        result?.type === 'cgpa'
            ? `Out of ${result.total.toFixed(2)}`
            : 'Not provided';

    const statistics = [
        {
            id: 1,

            label: 'Current CGPA',

            value: cgpa,

            description: cgpaScale,

            icon: GraduationCap,
        },

        {
            id: 2,

            label: 'Current Semester',

            value: currentDegree?.semester ?? '—',

            description: currentDegree?.totalSemesters
                ? `Of ${currentDegree.totalSemesters} semesters`
                : 'Degree in progress',

            icon: BookOpen,
        },

        {
            id: 3,

            label: 'Education Records',

            value: portfolioEducation.length,

            description: 'Academic qualifications',

            icon: School,
        },

        {
            id: 4,

            label: 'Expected Graduation',

            value: currentDegree?.endYear ?? '—',

            description: 'Software Engineering',

            icon: CalendarDays,
        },
    ];

    return (
        <section
            className="portfolio-section academics-section"
            aria-labelledby="academic-overview-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <GraduationCap size={16} />

                        ACADEMIC OVERVIEW

                    </span>

                    <h2 id="academic-overview-heading">

                        My Academic{' '}

                        <span className="portfolio-gradient-text">
                            Profile
                        </span>

                    </h2>

                    <p>
                        An overview of my educational
                        progress and academic qualifications.
                    </p>

                </div>

                <div className="academic-overview-grid">

                    {statistics.map((statistic) => {

                        const Icon = statistic.icon;

                        return (

                            <article
                                key={statistic.id}
                                className="academic-overview-card"
                            >

                                <div className="academic-overview-icon">

                                    <Icon
                                        size={27}
                                        aria-hidden="true"
                                    />

                                </div>

                                <strong>

                                    {statistic.value}

                                </strong>

                                <h3>

                                    {statistic.label}

                                </h3>

                                <p>

                                    {statistic.description}

                                </p>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>
    );
}