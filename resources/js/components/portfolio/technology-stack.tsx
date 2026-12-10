import { useState } from 'react';

import type { IconType } from 'react-icons';

import {
    SiCplusplus,
    SiPhp,
    SiJavascript,
    SiTypescript,
    SiHtml5,
    SiLaravel,
    SiReact,
    SiTailwindcss,
    SiFlutter,
    SiMysql,
    SiGit,
    SiGithub,
    SiVite,
    SiComposer,
} from 'react-icons/si';

import {
    FaCss3Alt,
    FaCode,
} from 'react-icons/fa';

import {
    Code2,
    Sparkles,
    ArrowUpRight,
} from 'lucide-react';

import { Link } from '@inertiajs/react';

import {
    technologyCategories,
} from '@/config/portfolio-technologies';

import usePortfolioTechnologies from
    '@/hooks/use-portfolio-technologies';

import type {
    TechnologyCategory,
} from '@/types/portfolio';

/* =========================================
   TECHNOLOGY ICON MAPPING
========================================= */

const technologyIcons: Record<string, IconType> = {
    cplusplus: SiCplusplus,
    php: SiPhp,
    javascript: SiJavascript,
    typescript: SiTypescript,
    html5: SiHtml5,
    css: FaCss3Alt,
    laravel: SiLaravel,
    react: SiReact,
    tailwindcss: SiTailwindcss,
    flutter: SiFlutter,
    mysql: SiMysql,
    git: SiGit,
    github: SiGithub,
    vite: SiVite,
    composer: SiComposer,
    inertia: FaCode,
};

/* =========================================
   TECHNOLOGY STACK COMPONENT
========================================= */

export default function TechnologyStack({ preview = false }: { preview?: boolean }) {

    const {
    technologies: portfolioTechnologies,
} = usePortfolioTechnologies();

    const [activeCategory, setActiveCategory] =
        useState<TechnologyCategory | 'all'>('all');

    const [expanded, setExpanded] = useState(false);

    /* Filter Technologies */

    const filteredTechnologies =
        activeCategory === 'all'
            ? portfolioTechnologies
            : portfolioTechnologies.filter(
                (technology) =>
                    technology.category === activeCategory,
            );

    const visibleTechnologies = preview && !expanded ? filteredTechnologies.slice(0, 8) : filteredTechnologies;

    /* Count Technologies */

    const getCategoryCount = (
        category: TechnologyCategory | 'all',
    ): number => {

        if (category === 'all') {
            return portfolioTechnologies.length;
        }

        return portfolioTechnologies.filter(
            (technology) =>
                technology.category === category,
        ).length;
    };

    return (
        <section
            id="technology-stack"
            className="portfolio-section technology-section"
            aria-labelledby="technology-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="technology-heading">

                    <span className="technology-eyebrow">
                        <Code2 size={16} />
                        MY TECHNICAL TOOLKIT
                    </span>

                    <h2 id="technology-heading">
                        Technologies I{' '}
                        <span className="portfolio-gradient-text">
                            Work With
                        </span>
                    </h2>

                    <p>
                        A growing collection of programming
                        languages, frameworks, databases and
                        development tools that I use to build
                        modern software solutions.
                    </p>

                </div>

                {/* Category Filters */}

                <div
                    className="technology-filters"
                    role="group"
                    aria-label="Filter technologies"
                >

                    {technologyCategories.map((category) => (

                        <button
                            key={category.value}
                            type="button"
                            onClick={() =>
                                setActiveCategory(category.value)
                            }
                            aria-pressed={
                                activeCategory === category.value
                            }
                            className={`technology-filter ${
                                activeCategory === category.value
                                    ? 'technology-filter-active'
                                    : ''
                            }`}
                        >

                            {category.label}

                            <span className="technology-filter-count">
                                {getCategoryCount(category.value)}
                            </span>

                        </button>

                    ))}

                </div>

                {/* Results Information */}

                <p
                    className="technology-results"
                    aria-live="polite"
                >
                    Showing {visibleTechnologies.length} of{' '}
                    {portfolioTechnologies.length} technologies
                </p>

                {/* Technology Cards */}

                <div className="technology-grid">

                    {visibleTechnologies.map((technology) => {

                        const Icon =
                            technologyIcons[technology.icon];

                        return (

                            <article
                                key={technology.id}
                                className="technology-card"
                            >

                                <div className="technology-card-top">

                                    <div
                                        className="technology-icon"
                                        style={{
                                            color: technology.color,
                                        }}
                                        aria-hidden="true"
                                    >

                                        {Icon ? (
                                            <Icon size={32} />
                                        ) : (
                                            <Sparkles size={32} />
                                        )}

                                    </div>

                                    <span
                                        className={`technology-status technology-status-${technology.status}`}
                                    >
                                        {technology.status === 'learning'
                                            ? 'Learning'
                                            : 'Practicing'}
                                    </span>

                                </div>

                                <h3>
                                    {technology.name}
                                </h3>

                                <p>
                                    {technology.description}
                                </p>

                                <span className="technology-card-category">

                                    {
                                        technologyCategories.find(
                                            (category) =>
                                                category.value ===
                                                technology.category,
                                        )?.label
                                    }

                                </span>

                            </article>

                        );

                    })}

                </div>

                {preview && filteredTechnologies.length > 8 && <div className="technology-preview-actions"><button type="button" className="portfolio-btn-outline" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded ? 'Show fewer technologies' : `Show ${filteredTechnologies.length - 8} more technologies`} <ArrowUpRight size={18}/></button></div>}
                {/* Bottom CTA */}

                <div className="technology-bottom">

                    <p>
                        Continuously learning, building and
                        improving through practical projects.
                    </p>

                    <Link
                        href="/skills"
                        className="portfolio-btn-outline"
                    >
                        Explore All Skills
                        <ArrowUpRight size={18} />
                    </Link>

                </div>

            </div>

        </section>
    );
}