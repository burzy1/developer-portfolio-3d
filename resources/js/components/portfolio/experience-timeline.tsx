import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useEffect, useState } from 'react';

import './final-career/career-panels.css';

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

const roleHash = /^#experience-role-(\d+)$/;

function currentRoleHash() {
    return typeof window === 'undefined' ? null : window.location.hash.match(roleHash)?.[1] ?? null;
}

/* =========================================
   EXPERIENCE TIMELINE
========================================= */

export default function ExperienceTimeline() {
    const { experiences: portfolioExperience } = usePortfolioContent();


    const [category, setCategory] =
        useState<ExperienceType | 'all'>('all');

    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [pendingJump, setPendingJump] = useState<string | null>(null);

    useEffect(() => {
        const syncHash = () => {
            const id = currentRoleHash();
            if (!id) return;
            setSelectedId(id);
            setCategory('all');
            setSearch('');
            setPendingJump(id);
        };
        syncHash();
        window.addEventListener('hashchange', syncHash);
        return () => window.removeEventListener('hashchange', syncHash);
    }, []);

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

    const selected = filteredExperience.find(({ id }) => String(id) === selectedId)
        ?? filteredExperience[0];

    useEffect(() => {
        if (!pendingJump) return;
        const target = document.getElementById(`experience-role-${pendingJump}`);
        target?.scrollIntoView({ block: 'start', behavior: 'instant' });
        setPendingJump(null);
    }, [pendingJump]);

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

                    <div className="final-career-milestones">
                        <div className="final-career-milestones__rail" role="group" aria-label="Published experience milestones">
                            {filteredExperience.map((experience) => (
                                <button
                                    type="button"
                                    key={experience.id}
                                    aria-pressed={experience.id === selected?.id}
                                    aria-controls="experience-milestone-detail"
                                    onClick={() => setSelectedId(String(experience.id))}
                                >
                                    <strong>{experience.title}</strong>
                                    <span>{experience.organization}</span>
                                </button>
                            ))}
                        </div>
                        <div id="experience-milestone-detail" className="final-career-milestones__detail">
                            {selected && (
                                <div id={`experience-role-${selected.id}`} key={selected.id}
                                    className="final-career-milestones__role">
                                    <div className="final-career-milestones__role-bar">
                                        <p role="status">Selected role: {selected.title}</p>
                                        <a href={`#experience-role-${selected.id}`}>Link to this role</a>
                                    </div>
                                    <ExperienceCard experience={selected} defaultExpanded />
                                </div>
                            )}
                        </div>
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