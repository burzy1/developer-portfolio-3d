import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useState } from 'react';

import {
    BriefcaseBusiness,
    Search,
    RotateCcw,
    FolderOpen,
} from 'lucide-react';

import ExperienceCard from
    '@/components/portfolio/experience-card';

import { experienceCategories } from '@/config/portfolio-experience';

import type {
    ExperienceType,
} from '@/types/portfolio';

/* =========================================
   EXPERIENCE TIMELINE
========================================= */

export default function ExperienceTimeline() {
    const { experiences: portfolioExperience } = usePortfolioContent();


    const [category, setCategory] =
        useState<ExperienceType | 'all'>('all');

    const [search, setSearch] = useState('');

    const experiences = portfolioExperience.filter(
        (experience) => !experience.isPlaceholder,
    );

    const searchQuery = search.trim().toLowerCase();

    const filteredExperience = experiences.filter(
        (experience) => {

            const matchesCategory =
                category === 'all' ||
                experience.type === category;

            const searchableText = [
                experience.title,
                experience.organization,
                experience.description,
                ...experience.technologies,
            ].join(' ').toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            return matchesCategory && matchesSearch;
        },
    );

    const resetFilters = () => {
        setCategory('all');
        setSearch('');
    };

    return (
        <section
            id="experience-timeline"
            className="portfolio-section experience-section"
            aria-labelledby="experience-heading"
        >

            <div className="portfolio-container">

                {/* SECTION HEADING */}

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <BriefcaseBusiness size={16} />

                        PRACTICAL DEVELOPMENT EXPERIENCE

                    </span>

                    <h2 id="experience-heading">

                        Experience &{' '}

                        <span className="portfolio-gradient-text">

                            Contributions

                        </span>

                    </h2>

                    <p>

                        Explore my independent projects,
                        academic development experience
                        and professional journey.

                    </p>

                </div>

                {/* FILTER PANEL */}

                <div className="project-explorer-panel">

                    <div className="project-search-wrapper">

                        <Search size={20} />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search experience or technologies..."
                            aria-label="Search experience"
                        />

                    </div>

                    {/* CATEGORY FILTERS */}

                    <div
                        className="experience-filters"
                        role="group"
                        aria-label="Experience categories"
                    >

                        {experienceCategories.map((item) => {

                            const count =
                                item.value === 'all'
                                    ? experiences.length
                                    : experiences.filter(
                                        (experience) =>
                                            experience.type === item.value,
                                    ).length;

                            return (

                                <button
                                    key={item.value}
                                    type="button"
                                    aria-pressed={
                                        category === item.value
                                    }
                                    className={
                                        `experience-filter ${
                                            category === item.value
                                                ? 'experience-filter-active'
                                                : ''
                                        }`
                                    }
                                    onClick={() =>
                                        setCategory(item.value)
                                    }
                                >

                                    {item.label}

                                    <span>{count}</span>

                                </button>

                            );

                        })}

                    </div>

                </div>

                {/* RESULTS TOOLBAR */}

                <div className="project-results-toolbar">

                    <p aria-live="polite">

                        Showing{' '}

                        <strong>
                            {filteredExperience.length}
                        </strong>

                        {' '}of{' '}

                        <strong>
                            {experiences.length}
                        </strong>

                        {' '}experience records

                    </p>

                    {(search || category !== 'all') && (

                        <button
                            type="button"
                            className="project-reset-button"
                            onClick={resetFilters}
                        >

                            <RotateCcw size={15} />

                            Reset Filters

                        </button>

                    )}

                </div>

                {/* EXPERIENCE RESULTS */}

                {filteredExperience.length > 0 ? (

                    <div className="experience-timeline">

                        {filteredExperience.map((experience) => (

                            <ExperienceCard
                                key={experience.id}
                                experience={experience}
                            />

                        ))}

                    </div>

                ) : (

                    <div className="experience-empty">

                        <FolderOpen size={48} />

                        <h3>No Experience Records Found</h3>

                        <p>

                            {search
                                ? 'Try searching with different keywords.'
                                : 'No experience records have been published in this category yet.'}

                        </p>

                        <button
                            type="button"
                            className="portfolio-btn-outline"
                            onClick={resetFilters}
                        >

                            View All Experience

                        </button>

                    </div>

                )}

            </div>

        </section>
    );
}