import { useState } from 'react';

import { Link } from '@inertiajs/react';

import {
    Globe,
    Monitor,
    Server,
    Database,
    BrainCircuit,
    Wrench,
    Code2,
    Smartphone,
    Star,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    ArrowUpRight,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    PortfolioService,
} from '@/types/portfolio';

import {
    serviceCategories,
} from '@/config/portfolio-services';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';


/* =========================================
   SERVICE CARD PROPS
========================================= */

interface ServiceCardProps {
    service: PortfolioService;
}

/* =========================================
   SERVICE ICONS
========================================= */

const serviceIcons: Record<string, LucideIcon> = {
    globe: Globe,
    frontend: Monitor,
    backend: Server,
    database: Database,
    ai: BrainCircuit,
    maintenance: Wrench,
    desktop: Code2,
    mobile: Smartphone,
};

/* =========================================
   REUSABLE SERVICE CARD
========================================= */

export default function ServiceCard({
    service,
}: ServiceCardProps) {
    const { projects: portfolioProjects } =
    usePortfolioProjects();

    const [expanded, setExpanded] = useState(false);

    const Icon =
        serviceIcons[service.icon] ?? Code2;

    const detailsId =
        `service-details-${service.id}`;

    const categoryLabel = serviceCategories.find(
        (category) =>
            category.value === service.category,
    )?.label;

    const relatedProjects = portfolioProjects.filter(
        (project) =>
            !project.isPlaceholder &&
            service.relatedProjectSlugs.includes(
                project.slug,
            ),
    );

    return (
        <article className="service-card">

            {/* OPTIONAL SERVICE IMAGE */}

            {service.image && (

                <div className="service-cover">

                    <img
                        src={service.image}
                        alt={service.title}
                        loading="lazy"
                    />

                </div>

            )}

            <div className="service-card-content">

               {/* SERVICE INQUIRY */}

<div className="service-card-actions">

    <Link
        href={`/contact?service=${encodeURIComponent(service.slug)}#contact-form`}
        className="portfolio-btn-outline"
    >

        Discuss This Service

        <ArrowUpRight size={17} />

    </Link>

</div>

                {/* CATEGORY */}

                <span className="service-category">

                    {categoryLabel}

                </span>

                <h3>{service.title}</h3>

                {/* READINESS */}

                <span
                    className={`service-readiness service-readiness-${service.readiness}`}
                >

                    {service.readiness === 'developing'
                        ? 'Developing Capability'
                        : 'Project-Based Experience'}

                </span>

                <p className="service-description">

                    {service.shortDescription}

                </p>

                {/* TECHNOLOGY STACK */}

                <div className="service-technologies">

                    {service.technologies.map(
                        (technology) => (

                            <span key={technology}>

                                {technology}

                            </span>

                        ),
                    )}

                </div>

                {/* EXPANDABLE SERVICE DETAILS */}

                <div className="service-expandable">

                    <button
                        type="button"
                        className="service-expand-button"
                        aria-expanded={expanded}
                        aria-controls={detailsId}
                        onClick={() =>
                            setExpanded(
                                (previous) => !previous,
                            )
                        }
                    >

                        {expanded
                            ? 'Hide Service Details'
                            : 'Explore Service Details'}

                        {expanded
                            ? <ChevronUp size={19} />
                            : <ChevronDown size={19} />}

                    </button>

                    <div
                        id={detailsId}
                        hidden={!expanded}
                    >

                        <p className="service-full-description">

                            {service.description}

                        </p>

                        <h4>Potential Deliverables</h4>

                        <ul className="service-deliverables">

                            {service.deliverables.map(
                                (deliverable) => (

                                    <li key={deliverable}>

                                        <CheckCircle2 size={17} />

                                        <span>
                                            {deliverable}
                                        </span>

                                    </li>

                                ),
                            )}

                        </ul>

                        {/* RELATED PROJECTS */}

                        {relatedProjects.length > 0 && (

                            <div className="service-related-projects">

                                <h4>Related Projects</h4>

                                {relatedProjects.map(
                                    (project) => (

                                        <Link
                                            key={project.id}
                                            href={`/projects/${project.slug}`}
                                        >

                                            {project.title}

                                            <ArrowUpRight size={15} />

                                        </Link>

                                    ),
                                )}

                            </div>

                        )}

                    </div>

                </div>

                {/* SERVICE INQUIRY */}

        <div className="service-card-actions">

            <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}#contact-form`}
                className="portfolio-btn-outline"
            >

                Discuss This Service

        <ArrowUpRight size={17} />

    </Link>

            </div>

            </div>

        </article>
    );
}