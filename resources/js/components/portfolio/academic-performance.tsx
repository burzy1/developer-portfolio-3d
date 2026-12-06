import {
    ChartNoAxesCombined,
    GraduationCap,
    BookOpen,
    School,
} from 'lucide-react';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';

/* =========================================
   ACADEMIC PERFORMANCE
========================================= */

export default function AcademicPerformance() {
    const { education: portfolioEducation } =
    usePortfolioEducation();

    const marksRecords = portfolioEducation
        .filter(
            (education) =>
                education.result?.type === 'marks' &&
                education.result.total > 0,
        )
        .sort(
            (a, b) =>
                (a.endYear ?? 0) - (b.endYear ?? 0),
        );

    const cgpaRecord = portfolioEducation.find(
        (education) =>
            education.status === 'in-progress' &&
            education.result?.type === 'cgpa',
    );

    if (
        marksRecords.length === 0 &&
        !cgpaRecord
    ) {
        return null;
    }

    return (
        <section
            id="academic-performance"
            className="portfolio-section academics-section"
            aria-labelledby="academic-performance-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <ChartNoAxesCombined size={16} />

                        ACADEMIC RESULTS

                    </span>

                    <h2 id="academic-performance-heading">

                        Academic{' '}

                        <span className="portfolio-gradient-text">

                            Performance

                        </span>

                    </h2>

                    <p>
                        An overview of my academic results
                        throughout my educational journey.
                    </p>

                </div>

                <div className="academic-performance-grid">

                    {/* SCHOOL AND COLLEGE MARKS */}

                    <article className="academic-performance-card">

                        <h3>School & College Results</h3>

                        <p>
                            Percentage-based academic results.
                        </p>

                        <div className="academic-marks-list">

                            {marksRecords.map((education) => {

                                const result = education.result!;

                                const percentage =
                                    (result.obtained /
                                        result.total) * 100;

                                const Icon =
                                    education.level === 'matriculation'
                                        ? School
                                        : BookOpen;

                                return (

                                    <div
                                        key={education.id}
                                        className="academic-marks-item"
                                    >

                                        <div className="academic-marks-title">

                                            <Icon size={21} />

                                            <h4>

                                                {education.qualification}

                                            </h4>

                                            <strong>

                                                {percentage.toFixed(2)}%

                                            </strong>

                                        </div>

                                        <div
                                            className="academic-marks-track"
                                            role="progressbar"
                                            aria-label={`${education.qualification} marks percentage`}
                                            aria-valuenow={percentage}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                        >

                                            <div
                                                className="academic-marks-fill"
                                                style={{
                                                    width:
                                                        `${Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                percentage,
                                                            ),
                                                        )}%`,
                                                }}
                                            />

                                        </div>

                                        <div className="academic-marks-footer">

                                            <span>

                                                {result.obtained}
                                                {' / '}
                                                {result.total}
                                                {' marks'}

                                            </span>

                                            <span>

                                                {education.endYear}

                                            </span>

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    </article>

                    {/* UNIVERSITY CGPA */}

                    {cgpaRecord?.result && (

                        <article className="academic-performance-card academic-cgpa-card">

                            <div className="academic-cgpa-icon">

                                <GraduationCap size={42} />

                            </div>

                            <h3>University CGPA</h3>

                            <div className="academic-cgpa-value">

                                {cgpaRecord.result.obtained.toFixed(2)}

                                <span>

                                    {' / '}

                                    {cgpaRecord.result.total.toFixed(2)}

                                </span>

                            </div>

                            <p>
                                {cgpaRecord.qualification}
                            </p>

                            <span className="academic-cgpa-institution">

                                {cgpaRecord.institution}

                            </span>

                            <span className="academic-cgpa-status">

                                Degree in Progress

                            </span>

                        </article>

                    )}

                </div>

            </div>

        </section>
    );
}