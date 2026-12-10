import { useState } from 'react';

import {
    GraduationCap,
    School,
    BookOpen,
    CalendarDays,
    MapPin,
    Building2,
    ChevronDown,
    ChevronUp,
    Award,
    BookOpenCheck,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    PortfolioEducation,
    EducationLevel,
    EducationStatus,
} from '@/types/portfolio';

/* =========================================
   EDUCATION CARD PROPS
========================================= */

interface EducationCardProps {
    education: PortfolioEducation;
}

/* =========================================
   EDUCATION ICONS
========================================= */

const educationIcons: Record<EducationLevel, LucideIcon> = {
    matriculation: School,
    intermediate: BookOpen,
    bachelor: GraduationCap,
    master: GraduationCap,
    doctorate: GraduationCap,
    other: BookOpen,
};

/* =========================================
   EDUCATION STATUS LABELS
========================================= */

const statusLabels: Record<EducationStatus, string> = {
    completed: 'Completed',
    'in-progress': 'Currently Pursuing',
    planned: 'Planned',
};

/* =========================================
   EDUCATION CARD
========================================= */

export default function EducationCard({
    education,
}: EducationCardProps) {
    const [expanded, setExpanded] = useState(false);

    const Icon = educationIcons[education.level];

    const result = education.result;

    const percentage =
        result && result.total > 0
            ? (result.obtained / result.total) * 100
            : null;

    const isMarks = result?.type === 'marks';

    const detailsId = `education-details-${education.id}`;

    const displayAchievements = education.achievements.filter((item) => !/^Project:\s+[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(item.trim()));
    const hasAdditionalDetails =
        education.coursework.length > 0 ||
        displayAchievements.length > 0;

    /* Format Education Period */

    const getPeriod = (): string => {
        if (education.startYear && education.endYear) {
            return `${education.startYear} — ${education.endYear}${
                education.status === 'in-progress'
                    ? ' (Expected)'
                    : ''
            }`;
        }

        if (education.endYear) {
            return `${education.endYear}`;
        }

        if (education.startYear) {
            return `${education.startYear} — Present`;
        }

        return 'Date not provided';
    };

    return (
        <article className="education-timeline-item">

            {/* Timeline Icon */}

            <div
                className="education-timeline-marker"
                aria-hidden="true"
            >
                <Icon size={24} />
            </div>

            {/* Education Card */}

            <div className="education-card">

                {/* Status and Date */}

                <div className="education-card-top">

                    <span
                        className={`education-status education-status-${education.status}`}
                    >
                        <span className="education-status-dot" />

                        {statusLabels[education.status]}
                    </span>

                    <span className="education-period">

                        <CalendarDays size={16} />

                        {getPeriod()}

                    </span>

                </div>

                {/* Institution Header */}

                <div className="education-card-header">

                    <div className="education-institution-logo">

                        {education.logo ? (

                            <img
                                src={education.logo}
                                alt={`${education.institution} logo`}
                                loading="lazy"
                            />

                        ) : (

                            <Icon
                                size={32}
                                aria-hidden="true"
                            />

                        )}

                    </div>

                    <div>

                        <h3>
                            {education.qualification}
                        </h3>

                        <p className="education-institution">

                            {education.institution}

                        </p>

                    </div>

                </div>

                {/* Education Information */}

                <div className="education-information">

                    <span>

                        <MapPin size={16} />

                        {education.location}

                    </span>

                    {education.board && (

                        <span>

                            <Building2 size={16} />

                            {education.board}

                        </span>

                    )}

                </div>

                <p className="education-description">

                    {education.description}

                </p>

                {/* Academic Result */}

                <div className="education-results">

                    {result && (

                        <div className="education-result-box">

                            <span className="education-result-label">

                                {isMarks
                                    ? 'Academic Marks'
                                    : result.type === 'cgpa'
                                        ? 'Current CGPA'
                                        : 'GPA'}

                            </span>

                            <strong className="education-result-value">

                                {isMarks
                                    ? result.obtained
                                    : result.obtained.toFixed(2)}

                                <span>
                                    {' / '}

                                    {isMarks
                                        ? result.total
                                        : result.total.toFixed(2)}
                                </span>

                            </strong>

                            {isMarks && percentage !== null && (

                                <>

                                    <div
                                        className="education-progress"
                                        role="progressbar"
                                        aria-label="Percentage of marks obtained"
                                        aria-valuenow={percentage}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                    >

                                        <div
                                            className="education-progress-fill"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    Math.max(0, percentage),
                                                )}%`,
                                            }}
                                        />

                                    </div>

                                    <span className="education-percentage">

                                        {percentage.toFixed(2)}%
                                        marks obtained

                                    </span>

                                </>

                            )}

                        </div>

                    )}

                    {/* Current Semester */}

                    {education.semester !== null && (

                        <div className="education-result-box">

                            <span className="education-result-label">

                                Current Semester

                            </span>

                            <strong className="education-result-value">

                                {education.semester}

                                {education.totalSemesters !== null && (

                                    <span>
                                        {' / '}
                                        {education.totalSemesters}
                                    </span>

                                )}

                            </strong>

                            <span className="education-percentage">

                                Degree in progress

                            </span>

                        </div>

                    )}

                </div>

                {/* Expandable Academic Details */}

                {hasAdditionalDetails && (

                    <div className="education-expandable">

                        <button
                            type="button"
                            className="education-expand-button"
                            onClick={() =>
                                setExpanded((previous) => !previous)
                            }
                            aria-expanded={expanded}
                            aria-controls={detailsId}
                        >

                            <span>

                                <BookOpenCheck size={18} />

                                {expanded
                                    ? 'Hide Academic Details'
                                    : 'View Academic Details'}

                            </span>

                            {expanded
                                ? <ChevronUp size={20} />
                                : <ChevronDown size={20} />}

                        </button>

                        <div
                            id={detailsId}
                            hidden={!expanded}
                        >

                            {/* Coursework */}

                            {education.coursework.length > 0 && (

                                <div className="education-coursework">

                                    <h4>Relevant Coursework</h4>

                                    <div className="education-coursework-list">

                                        {education.coursework.map(
                                            (course) => (

                                                <span
                                                    key={course}
                                                    className="education-course"
                                                >
                                                    {course}
                                                </span>

                                            ),
                                        )}

                                    </div>

                                </div>

                            )}

                            {/* Academic Achievements */}

                            {displayAchievements.length > 0 && (

                                <div className="education-achievements">

                                    <h4>

                                        <Award size={18} />

                                        Academic Achievements

                                    </h4>

                                    <ul>

                                        {displayAchievements.map(
                                            (achievement) => (

                                                <li key={achievement}>

                                                    {achievement}

                                                </li>

                                            ),
                                        )}

                                    </ul>

                                </div>

                            )}

                        </div>

                    </div>

                )}

            </div>

        </article>
    );
}