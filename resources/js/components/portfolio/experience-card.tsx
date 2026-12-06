import { useState } from 'react';

import { Link } from '@inertiajs/react';

import {
    BriefcaseBusiness,
    GraduationCap,
    Code2,
    Building2,
    Laptop,
    HeartHandshake,
    CalendarDays,
    MapPin,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    ArrowUpRight,
    ExternalLink,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    PortfolioExperience,
    ExperienceType,
} from '@/types/portfolio';

import {
    experienceTypeLabels,
    experienceStatusLabels,
    getExperiencePeriod,
} from '@/utils/portfolio/experience';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

/* =========================================
   COMPONENT PROPS
========================================= */

interface ExperienceCardProps {
    experience: PortfolioExperience;
}

/* =========================================
   EXPERIENCE ICONS
========================================= */

const experienceIcons:
    Record<ExperienceType, LucideIcon> = {

    'full-time': BriefcaseBusiness,

    'part-time': BriefcaseBusiness,

    internship: Building2,

    freelance: Laptop,

    independent: Code2,

    academic: GraduationCap,

    volunteer: HeartHandshake,
};

/* =========================================
   EXPERIENCE CARD
========================================= */

export default function ExperienceCard({
    experience,
}: ExperienceCardProps) {

    const { projects: portfolioProjects } =
    usePortfolioProjects();

    const [expanded, setExpanded] = useState(false);

    const Icon = experienceIcons[experience.type];

    const period = getExperiencePeriod(
        experience.startDate,
        experience.endDate,
        experience.status,
    );

    const detailsId =
        `experience-details-${experience.id}`;

    const relatedProjects = portfolioProjects.filter(
        (project) =>
            !project.isPlaceholder &&
            experience.relatedProjectSlugs.includes(
                project.slug,
            ),
    );

    const hasDetails =
        experience.responsibilities.length > 0 ||
        experience.contributions.length > 0 ||
        relatedProjects.length > 0;

    return (
        <article className="experience-timeline-item">

            {/* TIMELINE MARKER */}

            <div
                className="experience-marker"
                aria-hidden="true"
            >
                <Icon size={24} />
            </div>

            {/* EXPERIENCE CARD */}

            <div className="experience-card">

                {/* TYPE AND STATUS */}

                <div className="experience-card-top">

                    <span className="experience-type">

                        {experienceTypeLabels[experience.type]}

                    </span>

                    {experience.status !== 'unspecified' && (

                        <span
                            className={`experience-status experience-status-${experience.status}`}
                        >

                            {experienceStatusLabels[
                                experience.status
                            ]}

                        </span>

                    )}

                </div>

                {/* ORGANIZATION */}

                <div className="experience-card-header">

                    <div className="experience-logo">

                        {experience.organizationLogo ? (

                            <img
                                src={experience.organizationLogo}
                                alt={`${experience.organization} logo`}
                                loading="lazy"
                            />

                        ) : (

                            <Icon size={32} />

                        )}

                    </div>

                    <div>

                        <h3>{experience.title}</h3>

                        <p className="experience-organization">

                            {experience.organization}

                        </p>

                    </div>

                </div>

                {/* METADATA */}

                <div className="experience-metadata">

                    {period && (

                        <span>

                            <CalendarDays size={16} />

                            {period}

                        </span>

                    )}

                    {experience.location && (

                        <span>

                            <MapPin size={16} />

                            {experience.location}

                        </span>

                    )}

                    {experience.locationType && (

                        <span className="experience-location-type">

                            {experience.locationType}

                        </span>

                    )}

                </div>

                {/* DESCRIPTION */}

                <p className="experience-description">

                    {experience.description}

                </p>

                {/* TECHNOLOGIES */}

                <div className="experience-technologies">

                    {experience.technologies.map(
                        (technology) => (

                            <span key={technology}>

                                {technology}

                            </span>

                        ),
                    )}

                </div>

                {/* ORGANIZATION WEBSITE */}

                {experience.organizationUrl && (

                    <a
                        href={experience.organizationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="experience-organization-link"
                    >

                        Visit Organization

                        <ExternalLink size={15} />

                    </a>

                )}

                {/* EXPANDABLE DETAILS */}

                {hasDetails && (

                    <div className="experience-expandable">

                        <button
                            type="button"
                            className="experience-expand-button"
                            aria-expanded={expanded}
                            aria-controls={detailsId}
                            onClick={() =>
                                setExpanded(
                                    (previous) => !previous,
                                )
                            }
                        >

                            {expanded
                                ? 'Hide Experience Details'
                                : 'View Experience Details'}

                            {expanded
                                ? <ChevronUp size={20} />
                                : <ChevronDown size={20} />}

                        </button>

                        <div
                            id={detailsId}
                            hidden={!expanded}
                        >

                            {/* RESPONSIBILITIES */}

                            {experience.responsibilities.length > 0 && (

                                <div className="experience-detail-section">

                                    <h4>Roles & Responsibilities</h4>

                                    <ul>

                                        {experience.responsibilities.map(
                                            (responsibility) => (

                                                <li key={responsibility}>

                                                    <CheckCircle2 size={17} />

                                                    <span>
                                                        {responsibility}
                                                    </span>

                                                </li>

                                            ),
                                        )}

                                    </ul>

                                </div>

                            )}

                            {/* CONTRIBUTIONS */}

                            {experience.contributions.length > 0 && (

                                <div className="experience-detail-section">

                                    <h4>Key Contributions</h4>

                                    <ul>

                                        {experience.contributions.map(
                                            (contribution) => (

                                                <li key={contribution}>

                                                    <CheckCircle2 size={17} />

                                                    <span>
                                                        {contribution}
                                                    </span>

                                                </li>

                                            ),
                                        )}

                                    </ul>

                                </div>

                            )}

                            {/* RELATED PROJECTS */}

                            {relatedProjects.length > 0 && (

                                <div className="experience-detail-section">

                                    <h4>Related Projects</h4>

                                    <div className="experience-project-links">

                                        {relatedProjects.map(
                                            (project) => (

                                                <Link
                                                    key={project.id}
                                                    href={`/projects/${project.slug}`}
                                                >

                                                    <Code2 size={17} />

                                                    <span>
                                                        {project.title}
                                                    </span>

                                                    <ArrowUpRight size={15} />

                                                </Link>

                                            ),
                                        )}

                                    </div>

                                </div>

                            )}

                        </div>

                    </div>

                )}

            </div>

        </article>
    );
}