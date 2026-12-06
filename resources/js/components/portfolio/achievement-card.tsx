import { useState } from 'react';

import { Link } from '@inertiajs/react';

import {
    Trophy,
    GraduationCap,
    Code2,
    FolderCode,
    BriefcaseBusiness,
    Medal,
    Award,
    CalendarDays,
    Building2,
    ChevronDown,
    ChevronUp,
    ArrowUpRight,
    CheckCircle2,
    Star,
    ExternalLink,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    PortfolioAchievement,
    AchievementCategory,
} from '@/types/portfolio';

import {
    achievementCategories,
} from '@/config/portfolio-achievements';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

import {
    formatExperienceDate,
} from '@/utils/portfolio/experience';

/* =========================================
   COMPONENT PROPS
========================================= */

interface AchievementCardProps {
    achievement: PortfolioAchievement;
}

/* =========================================
   ACHIEVEMENT ICONS
========================================= */

const achievementIcons:
    Record<AchievementCategory, LucideIcon> = {

    academic: GraduationCap,

    technical: Code2,

    project: FolderCode,

    professional: BriefcaseBusiness,

    competition: Medal,

    award: Trophy,

    other: Award,
};

/* =========================================
   ACHIEVEMENT CARD
========================================= */

export default function AchievementCard({
    achievement,
}: AchievementCardProps) {
    const { projects: portfolioProjects } =
    usePortfolioProjects();

    const [expanded, setExpanded] = useState(false);

    const Icon = achievementIcons[achievement.category];

    const categoryLabel = achievementCategories.find(
        (category) =>
            category.value === achievement.category,
    )?.label;

    const formattedDate = formatExperienceDate(
        achievement.date,
    );

    const relatedProject = portfolioProjects.find(
        (project) =>
            project.slug === achievement.relatedProjectSlug &&
            !project.isPlaceholder,
    );

    const detailsId =
        `achievement-details-${achievement.id}`;

    return (
        <article className="achievement-card">

            {/* ACHIEVEMENT COVER */}

            <div className="achievement-cover">

                {achievement.image ? (

                    <img
                        src={achievement.image}
                        alt={`${achievement.title} achievement`}
                        loading="lazy"
                    />

                ) : (

                    <div className="achievement-cover-placeholder">

                        <Icon
                            size={64}
                            strokeWidth={1.3}
                            aria-hidden="true"
                        />

                    </div>

                )}

                {achievement.featured && (

                    <span className="achievement-featured">

                        <Star size={13} />

                        Featured

                    </span>

                )}

            </div>

            {/* ACHIEVEMENT CONTENT */}

            <div className="achievement-content">

                {/* CATEGORY AND STATUS */}

                <div className="achievement-meta">

                    <span className="achievement-category">

                        {categoryLabel}

                    </span>

                    <span
                        className={`achievement-status achievement-status-${achievement.status}`}
                    >

                        {achievement.status === 'completed'
                            ? 'Completed'
                            : 'In Progress'}

                    </span>

                </div>

                <span className="achievement-type">

                    {achievement.type === 'milestone'
                        ? 'Development Milestone'
                        : 'Achievement & Recognition'}

                </span>

                <h3>

                    {achievement.title}

                </h3>

                {/* ORGANIZATION AND DATE */}

                <div className="achievement-information">

                    {achievement.organization && (

                        <span>

                            <Building2 size={16} />

                            {achievement.organization}

                        </span>

                    )}

                    {formattedDate && (

                        <span>

                            <CalendarDays size={16} />

                            {formattedDate}

                        </span>

                    )}

                </div>

                <p className="achievement-description">

                    {achievement.description}

                </p>

                {/* SKILLS */}

                <div className="achievement-skills">

                    {achievement.skills.map((skill) => (

                        <span key={skill}>

                            {skill}

                        </span>

                    ))}

                </div>

                {/* EXPANDABLE HIGHLIGHTS */}

                {achievement.highlights.length > 0 && (

                    <div className="achievement-expandable">

                        <button
                            type="button"
                            className="achievement-expand-button"
                            aria-expanded={expanded}
                            aria-controls={detailsId}
                            onClick={() =>
                                setExpanded(
                                    (previous) => !previous,
                                )
                            }
                        >

                            {expanded
                                ? 'Hide Highlights'
                                : 'View Highlights'}

                            {expanded
                                ? <ChevronUp size={19} />
                                : <ChevronDown size={19} />}

                        </button>

                        <div
                            id={detailsId}
                            hidden={!expanded}
                        >

                            <ul className="achievement-highlights">

                                {achievement.highlights.map(
                                    (highlight) => (

                                        <li key={highlight}>

                                            <CheckCircle2 size={17} />

                                            <span>
                                                {highlight}
                                            </span>

                                        </li>

                                    ),
                                )}

                            </ul>

                        </div>

                    </div>

                )}

                {/* ACHIEVEMENT ACTIONS */}

                {(relatedProject ||
                    achievement.evidenceUrl) && (

                    <div className="achievement-actions">

                        {relatedProject && (

                            <Link
                                href={`/projects/${relatedProject.slug}`}
                                className="achievement-action-link"
                            >

                                View Related Project

                                <ArrowUpRight size={17} />

                            </Link>

                        )}

                        {achievement.evidenceUrl && (

                            <a
                                href={achievement.evidenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="achievement-action-link"
                            >

                                View Supporting Evidence

                                <ExternalLink size={17} />

                            </a>

                        )}

                    </div>

                )}

            </div>

        </article>
    );
}