import {
    GraduationCap,
    TrendingUp,
    CheckCircle2,
    BookOpen,
    ChartNoAxesCombined,
    Clock,
} from 'lucide-react';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';

import type {
    SemesterStatus,
} from '@/types/portfolio';

/* =========================================
   SEMESTER STATUS LABELS
========================================= */

const statusLabels: Record<SemesterStatus, string> = {
    completed: 'Completed',
    'in-progress': 'In Progress',
    upcoming: 'Upcoming',
};

/* =========================================
   SEMESTER PERFORMANCE COMPONENT
========================================= */

export default function SemesterPerformance() {
    const {
    semesters: portfolioSemesters,
} = usePortfolioEducation();

    const semesters = [...portfolioSemesters].sort(
        (a, b) => a.semester - b.semester,
    );

    const completedSemesters = semesters.filter(
        (semester) => semester.status === 'completed',
    );

    const recordedSemesters = semesters.filter(
        (semester) =>
            semester.gpa !== null &&
            semester.cgpa !== null,
    );

    const latestResult =
        recordedSemesters[recordedSemesters.length - 1];

    const currentSemester = semesters.find(
        (semester) => semester.status === 'in-progress',
    );

    const recordedGpas = recordedSemesters.map(
        (semester) => semester.gpa!,
    );

    const highestGpa =
        recordedGpas.length > 0
            ? Math.max(...recordedGpas).toFixed(2)
            : '—';

    /* =====================================
       AUTOMATIC STATISTICS
    ===================================== */

    const statistics = [
        {
            id: 1,
            title: 'Latest Listed CGPA',
            value: latestResult?.cgpa?.toFixed(2) ?? '—',
            icon: GraduationCap,
        },
        {
            id: 2,
            title: 'Highest Semester GPA',
            value: highestGpa,
            icon: TrendingUp,
        },
        {
            id: 3,
            title: 'Completed Semesters',
            value: completedSemesters.length,
            icon: CheckCircle2,
        },
        {
            id: 4,
            title: 'Current Semester',
            value: currentSemester?.semester ?? '—',
            icon: BookOpen,
        },
    ];

    return (
        <section
            id="semester-performance"
            className="portfolio-section academics-section"
            aria-labelledby="semester-performance-heading"
        >

            <div className="portfolio-container">

                {/* SECTION HEADING */}

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <ChartNoAxesCombined size={16} />

                        UNIVERSITY ACADEMIC PERFORMANCE

                    </span>

                    <h2 id="semester-performance-heading">

                        Semester-wise{' '}

                        <span className="portfolio-gradient-text">

                            Results

                        </span>

                    </h2>

                    <p>

                        Tracking my academic performance,
                        semester results and cumulative
                        progress throughout my Software
                        Engineering degree.

                    </p>

                </div>

                {/* ACADEMIC STATISTICS */}

                <div className="academic-overview-grid">

                    {statistics.map((statistic) => {

                        const Icon = statistic.icon;

                        return (

                            <article
                                key={statistic.id}
                                className="academic-overview-card"
                            >

                                <div className="academic-overview-icon">

                                    <Icon size={27} />

                                </div>

                                <strong>

                                    {statistic.value}

                                </strong>

                                <h3>

                                    {statistic.title}

                                </h3>

                            </article>

                        );

                    })}

                </div>

                {/* GPA AND CGPA CHART */}

                {recordedSemesters.length > 0 && (

                    <div className="semester-chart-card">

                        <div className="semester-card-heading">

                            <h3>GPA & CGPA Comparison</h3>

                            <p>
                                Semester-wise performance
                                on a 4.00 grading scale.
                            </p>

                        </div>

                        <div className="semester-chart-scroll">

                            <div
                                className="semester-chart"
                                style={{
                                    minWidth: Math.max(
                                        320,
                                        recordedSemesters.length * 100,
                                    ),
                                }}
                                aria-hidden="true"
                            >

                                {/* CHART AXIS */}

                                <div className="semester-chart-axis">

                                    {[4, 3, 2, 1, 0].map(
                                        (value) => (

                                            <span key={value}>

                                                {value.toFixed(1)}

                                            </span>

                                        ),
                                    )}

                                </div>

                                {/* CHART BARS */}

                                <div className="semester-chart-content">

                                    <div className="semester-chart-gridlines">

                                        {[4, 3, 2, 1, 0].map(
                                            (value) => (

                                                <div key={value} />

                                            ),
                                        )}

                                    </div>

                                    {recordedSemesters.map(
                                        (semester) => (

                                            <div
                                                key={semester.id}
                                                className="semester-chart-group"
                                            >

                                                <div className="semester-chart-bars">

                                                    <div
                                                        className="semester-bar semester-bar-gpa"
                                                        style={{
                                                            height: `${(
                                                                (semester.gpa ?? 0) / 4
                                                            ) * 100}%`,
                                                        }}
                                                        title={`GPA: ${semester.gpa}`}
                                                    >

                                                        <span>
                                                            {semester.gpa?.toFixed(2)}
                                                        </span>

                                                    </div>

                                                    <div
                                                        className="semester-bar semester-bar-cgpa"
                                                        style={{
                                                            height: `${(
                                                                (semester.cgpa ?? 0) / 4
                                                            ) * 100}%`,
                                                        }}
                                                        title={`CGPA: ${semester.cgpa}`}
                                                    >

                                                        <span>
                                                            {semester.cgpa?.toFixed(2)}
                                                        </span>

                                                    </div>

                                                </div>

                                                <div className="semester-chart-label">

                                                    Sem {semester.semester}

                                                </div>

                                            </div>

                                        ),
                                    )}

                                </div>

                            </div>

                        </div>

                        {/* CHART LEGEND */}

                        <div className="semester-chart-legend">

                            <span>

                                <i className="semester-legend-gpa" />

                                GPA

                            </span>

                            <span>

                                <i className="semester-legend-cgpa" />

                                CGPA

                            </span>

                        </div>

                    </div>

                )}

                {/* SEMESTER RESULTS TABLE */}

                <div className="semester-results-card">

                    <div className="semester-card-heading">

                        <h3>Complete Semester Results</h3>

                        <p>
                            Academic results and semester
                            completion status.
                        </p>

                    </div>

                    <div className="semester-table-wrapper">

                        <table className="semester-table">

                            <thead>

                                <tr>

                                    <th scope="col">Semester</th>
                                    <th scope="col">GPA</th>
                                    <th scope="col">CGPA</th>
                                    <th scope="col">Status</th>

                                </tr>

                            </thead>

                            <tbody>

                                {semesters.map((semester) => {

                                    const StatusIcon =
                                        semester.status === 'completed'
                                            ? CheckCircle2
                                            : semester.status === 'in-progress'
                                                ? BookOpen
                                                : Clock;

                                    return (

                                        <tr key={semester.id}>

                                            <th scope="row">

                                                Semester {semester.semester}

                                            </th>

                                            <td className="semester-gpa-value">

                                                {semester.gpa?.toFixed(2) ?? '—'}

                                            </td>

                                            <td className="semester-cgpa-value">

                                                {semester.cgpa?.toFixed(2) ?? '—'}

                                            </td>

                                            <td>

                                                <span
                                                    className={`semester-status semester-status-${semester.status}`}
                                                >

                                                    <StatusIcon size={15} />

                                                    {statusLabels[semester.status]}

                                                </span>

                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                    <p className="semester-results-note">

                        Results are based on recorded academic
                        information and will be updated as
                        future semester results become available.

                    </p>

                </div>

            </div>

        </section>
    );
}