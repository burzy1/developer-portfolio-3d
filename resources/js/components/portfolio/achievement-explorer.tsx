import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useState } from 'react';

import {
    Trophy,
    Search,
    SlidersHorizontal,
    RotateCcw,
    FolderOpen,
} from 'lucide-react';

import AchievementCard from
    '@/components/portfolio/achievement-card';

import { achievementCategories } from '@/config/portfolio-achievements';

import type {
    AchievementCategory,
    AchievementType,
    AchievementStatus,
} from '@/types/portfolio';

/* =========================================
   SORTING OPTIONS
========================================= */

type AchievementSort =
    | 'featured'
    | 'newest'
    | 'title-asc'
    | 'title-desc';

/* =========================================
   ACHIEVEMENT EXPLORER
========================================= */

export default function AchievementExplorer() {
    const { achievements: portfolioAchievements } = usePortfolioContent();


    const [search, setSearch] = useState('');

    const [category, setCategory] =
        useState<AchievementCategory | 'all'>('all');

    const [type, setType] =
        useState<AchievementType | 'all'>('all');

    const [status, setStatus] =
        useState<AchievementStatus | 'all'>('all');

    const [featuredOnly, setFeaturedOnly] =
        useState(false);

    const [sortBy, setSortBy] =
        useState<AchievementSort>('featured');

    const achievements = portfolioAchievements.filter(
        (achievement) => !achievement.isPlaceholder,
    );

    /* =====================================
       SEARCH & FILTERING
    ===================================== */

    const searchQuery = search.trim().toLowerCase();

    const filteredAchievements = achievements
        .filter((achievement) => {

            const searchableText = [
                achievement.title,
                achievement.description,
                achievement.organization ?? '',
                ...achievement.skills,
                ...achievement.highlights,
            ].join(' ').toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            const matchesCategory =
                category === 'all' ||
                achievement.category === category;

            const matchesType =
                type === 'all' ||
                achievement.type === type;

            const matchesStatus =
                status === 'all' ||
                achievement.status === status;

            const matchesFeatured =
                !featuredOnly || achievement.featured;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesType &&
                matchesStatus &&
                matchesFeatured
            );
        })
        .sort((a, b) => {

            if (sortBy === 'title-asc') {
                return a.title.localeCompare(b.title);
            }

            if (sortBy === 'title-desc') {
                return b.title.localeCompare(a.title);
            }

            if (sortBy === 'newest') {
                return (b.date ?? '').localeCompare(
                    a.date ?? '',
                );
            }

            return Number(b.featured) -
                Number(a.featured);
        });

    /* =====================================
       RESET FILTERS
    ===================================== */

    const resetFilters = () => {

        setSearch('');
        setCategory('all');
        setType('all');
        setStatus('all');
        setFeaturedOnly(false);
        setSortBy('featured');
    };

    const hasActiveFilters =
        search.trim() !== '' ||
        category !== 'all' ||
        type !== 'all' ||
        status !== 'all' ||
        featuredOnly ||
        sortBy !== 'featured';

    return (
        <section
            id="achievements"
            className="portfolio-section achievements-section"
            aria-labelledby="achievements-heading"
        >

            <div className="portfolio-container">

                {/* SECTION HEADING */}

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <Trophy size={16} />

                        MY GROWTH & ACCOMPLISHMENTS

                    </span>

                    <h2 id="achievements-heading">

                        Explore My{' '}

                        <span className="portfolio-gradient-text">

                            Achievements

                        </span>

                    </h2>

                    <p>

                        Discover my technical development
                        milestones, learning accomplishments
                        and professional achievements.

                    </p>

                </div>

                {/* FILTER PANEL */}

                <div className="project-explorer-panel">

                    <div className="project-filter-heading">

                        <SlidersHorizontal size={20} />

                        <h3>Search & Filter Achievements</h3>

                    </div>

                    {/* SEARCH */}

                    <div className="project-search-wrapper">

                        <Search
                            size={20}
                            aria-hidden="true"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search achievements, skills or organizations..."
                            aria-label="Search achievements"
                        />

                    </div>

                    {/* FILTER OPTIONS */}

                    <div className="project-filter-grid">

                        <label className="project-filter-field">

                            <span>Category</span>

                            <select
                                value={category}
                                onChange={(event) =>
                                    setCategory(
                                        event.target.value as
                                            AchievementCategory | 'all',
                                    )
                                }
                            >

                                {achievementCategories.map(
                                    (item) => (

                                        <option
                                            key={item.value}
                                            value={item.value}
                                        >

                                            {item.label}

                                        </option>

                                    ),
                                )}

                            </select>

                        </label>

                        {/* ACHIEVEMENT TYPE */}

                        <label className="project-filter-field">

                            <span>Record Type</span>

                            <select
                                value={type}
                                onChange={(event) =>
                                    setType(
                                        event.target.value as
                                            AchievementType | 'all',
                                    )
                                }
                            >

                                <option value="all">
                                    All Types
                                </option>

                                <option value="achievement">
                                    Achievements & Awards
                                </option>

                                <option value="milestone">
                                    Development Milestones
                                </option>

                            </select>

                        </label>

                        {/* STATUS */}

                        <label className="project-filter-field">

                            <span>Status</span>

                            <select
                                value={status}
                                onChange={(event) =>
                                    setStatus(
                                        event.target.value as
                                            AchievementStatus | 'all',
                                    )
                                }
                            >

                                <option value="all">
                                    All Statuses
                                </option>

                                <option value="completed">
                                    Completed
                                </option>

                                <option value="in-progress">
                                    In Progress
                                </option>

                            </select>

                        </label>

                        {/* SORTING */}

                        <label className="project-filter-field">

                            <span>Sort Achievements</span>

                            <select
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(
                                        event.target.value as
                                            AchievementSort,
                                    )
                                }
                            >

                                <option value="featured">
                                    Featured First
                                </option>

                                <option value="newest">
                                    Newest First
                                </option>

                                <option value="title-asc">
                                    Name: A — Z
                                </option>

                                <option value="title-desc">
                                    Name: Z — A
                                </option>

                            </select>

                        </label>

                    </div>

                    {/* FEATURED FILTER */}

                    <div className="project-filter-bottom">

                        <label className="project-featured-checkbox">

                            <input
                                type="checkbox"
                                checked={featuredOnly}
                                onChange={(event) =>
                                    setFeaturedOnly(
                                        event.target.checked,
                                    )
                                }
                            />

                            Featured Achievements Only

                        </label>

                        <button
                            type="button"
                            onClick={resetFilters}
                            disabled={!hasActiveFilters}
                            className="project-reset-button"
                        >

                            <RotateCcw size={16} />

                            Clear All Filters

                        </button>

                    </div>

                </div>

                {/* RESULT COUNT */}

                <div className="project-results-toolbar">

                    <p aria-live="polite">

                        Showing{' '}

                        <strong>
                            {filteredAchievements.length}
                        </strong>

                        {' '}of{' '}

                        <strong>
                            {achievements.length}
                        </strong>

                        {' '}achievement and milestone records

                    </p>

                </div>

                {/* ACHIEVEMENT RESULTS */}

                {filteredAchievements.length > 0 ? (

                    <div className="achievements-grid">

                        {filteredAchievements.map(
                            (achievement) => (

                                <AchievementCard
                                    key={achievement.id}
                                    achievement={achievement}
                                />

                            ),
                        )}

                    </div>

                ) : (

                    <div className="achievement-empty">

                        <FolderOpen size={48} />

                        <h3>No Matching Achievements</h3>

                        <p>

                            No records match the selected
                            filters. Try another category
                            or search term.

                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="portfolio-btn-outline"
                        >

                            View All Achievements

                        </button>

                    </div>

                )}

            </div>

        </section>
    );
}