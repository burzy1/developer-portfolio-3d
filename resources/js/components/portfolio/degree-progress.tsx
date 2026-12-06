import {
    GraduationCap,
    CheckCircle2,
    BookOpen,
    Clock,
    CalendarDays,
} from 'lucide-react';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';

/* =========================================
   UNIVERSITY DEGREE PROGRESS
========================================= */

export default function DegreeProgress() {

    /* =====================================
       DYNAMIC EDUCATION DATA
    ===================================== */

    const {
        currentEducation: degree,
        completedSemesterCount,
        semesters: semesterResults,
    } = usePortfolioEducation();

    /* =====================================
       VALIDATE DEGREE INFORMATION
    ===================================== */

    if (
        !degree ||
        degree.semester === null ||
        degree.totalSemesters === null ||
        degree.totalSemesters <= 0
    ) {
        return null;
    }

    /* =====================================
       DEGREE PROGRESS CALCULATIONS
    ===================================== */

    const totalSemesters = degree.totalSemesters;

    const currentSemester = Math.min(
        totalSemesters,
        Math.max(1, degree.semester),
    );

    const completedSemesters = Math.min(
        totalSemesters,
        Math.max(0, completedSemesterCount),
    );

    const futureSemesters = Math.max(
        0,
        totalSemesters - currentSemester,
    );

    const completionPercentage =
        (completedSemesters / totalSemesters) * 100;

    const semesters = Array.from(
        { length: totalSemesters },

        (_, index) => index + 1,
    );

    /* =====================================
       DEGREE PROGRESS SECTION
    ===================================== */

    return (
        <section
            id="degree-progress"
            className="portfolio-section academics-section"
            aria-labelledby="degree-progress-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <GraduationCap size={16} />

                        UNIVERSITY DEVELOPMENT

                    </span>

                    <h2 id="degree-progress-heading">

                        Degree{' '}

                        <span className="portfolio-gradient-text">
                            Progress
                        </span>

                    </h2>

                    <p>
                        My ongoing journey towards completing
                        a Software Engineering degree.
                    </p>

                </div>

                <div className="degree-progress-card">

                    {/* DEGREE HEADER */}

                    <div className="degree-progress-header">

                        <div className="degree-progress-icon">

                            <GraduationCap size={36} />

                        </div>

                        <div>

                            <h3>
                                {degree.qualification}
                            </h3>

                            <p>
                                {degree.institution}
                            </p>

                            <span className="degree-period">

                                <CalendarDays size={16} />

                                {degree.startYear ?? '—'}
                                {' — '}
                                {degree.endYear ?? '—'}
                                {' (Expected)'}

                            </span>

                        </div>

                    </div>

                    {/* DEGREE STATISTICS */}

                    <div className="degree-statistics">

                        <div>

                            <strong>
                                {completedSemesters}
                            </strong>

                            <span>
                                Completed Semesters
                            </span>

                        </div>

                        <div>

                            <strong>
                                {currentSemester}
                            </strong>

                            <span>
                                Current Semester
                            </span>

                        </div>

                        <div>

                            <strong>
                                {futureSemesters}
                            </strong>

                            <span>
                                Future Semesters
                            </span>

                        </div>

                    </div>

                    {/* SEMESTER CARDS */}

                    <div className="degree-semester-grid">

                        {semesters.map((semester) => {

                            const semesterRecord =
                                semesterResults.find(
                                    (record) =>
                                        record.semester === semester,
                                );

                            const status =
                                semesterRecord?.status === 'completed'
                                    ? 'completed'
                                    : semesterRecord?.status === 'in-progress'
                                        ? 'current'
                                        : semesterRecord?.status === 'upcoming'
                                            ? 'upcoming'
                                            : semester === currentSemester
                                                ? 'current'
                                                : semester > currentSemester
                                                    ? 'upcoming'
                                                    : 'unknown';

                            const Icon =
                                status === 'completed'
                                    ? CheckCircle2
                                    : status === 'current'
                                        ? BookOpen
                                        : Clock;

                            const statusLabel =
                                status === 'completed'
                                    ? 'Completed'
                                    : status === 'current'
                                        ? 'In Progress'
                                        : status === 'upcoming'
                                            ? 'Upcoming'
                                            : 'Not Available';

                            const styleStatus =
                                status === 'unknown'
                                    ? 'upcoming'
                                    : status;

                            return (

                                <div
                                    key={semester}
                                    className={`degree-semester degree-semester-${styleStatus}`}
                                >

                                    <Icon size={25} />

                                    <strong>

                                        Semester {semester}

                                    </strong>

                                    <span>

                                        {statusLabel}

                                    </span>

                                </div>

                            );

                        })}

                    </div>

                    {/* OVERALL PROGRESS */}

                    <div className="degree-progress-summary">

                        <div className="degree-progress-label">

                            <span>
                                Semester Completion
                            </span>

                            <strong>

                                {completionPercentage.toFixed(0)}%

                            </strong>

                        </div>

                        <div
                            className="degree-progress-track"
                            role="progressbar"
                            aria-label="Completed semesters"
                            aria-valuenow={completionPercentage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >

                            <div
                                className="degree-progress-fill"
                                style={{
                                    width:
                                        `${completionPercentage}%`,
                                }}
                            />

                        </div>

                        <p>

                            {completedSemesters} of{' '}
                            {totalSemesters} semesters completed.
                            Current semester: {currentSemester}.

                        </p>

                    </div>

                </div>

            </div>

        </section>
    );
}