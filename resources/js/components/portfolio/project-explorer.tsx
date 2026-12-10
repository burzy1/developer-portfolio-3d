import PortfolioProjectWall from './project-wall/wall';
import { ProjectScreenshotShelf } from '@/components/portfolio/final-project-motion/project-motion';
import { useRemember } from '@inertiajs/react';
import { useProjectsMotion } from './projects-motion';

import {
    Search,
    SlidersHorizontal,
    LayoutGrid,
    List,
    RotateCcw,
    FolderOpen,
} from 'lucide-react';

import ProjectCard from '@/components/portfolio/project-card';

import SocialLinks from '@/components/portfolio/social-links';
import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

import { projectCategories } from '@/config/portfolio-projects';

import type {
    ProjectCategory,
    ProjectStatus,
} from '@/types/portfolio';

type ProjectSort =
    | 'featured'
    | 'title-asc'
    | 'title-desc';

type ProjectView = 'grid' | 'list' | 'wall';

/* =========================================
   ADVANCED PROJECT EXPLORER
========================================= */

export default function ProjectExplorer() {

    const { projects: portfolioProjects } = usePortfolioProjects();

    const availableTechnologies = Array.from(
        new Set(portfolioProjects.flatMap((project) =>
            project.technologies.map((technology) => technology.name),
        )),
    ).sort((a, b) => a.localeCompare(b));

    const [search, setSearch] = useRemember('', 'portfolio.projects.search');

    const [category, setCategory] =
        useRemember<ProjectCategory | 'all'>('all', 'portfolio.projects.category');

    const [technology, setTechnology] =
        useRemember('all', 'portfolio.projects.technology');

    const [status, setStatus] =
        useRemember<ProjectStatus | 'all'>('all', 'portfolio.projects.status');

    const [featuredOnly, setFeaturedOnly] =
        useRemember(false, 'portfolio.projects.featured');

    const [sortBy, setSortBy] =
        useRemember<ProjectSort>('featured', 'portfolio.projects.sort');

    const [viewMode, setViewMode] =
        useRemember<ProjectView>('grid', 'portfolio.projects.view');

    const realProjects = portfolioProjects.filter(
        (project) => !project.isPlaceholder,
    );

    const availableCategories = projectCategories.filter(
        (item) =>
            item.value === 'all' ||
            realProjects.some(
                (project) =>
                    project.category === item.value,
            ),
    );

    /* =====================================
       SEARCH AND FILTERING
    ===================================== */

    const searchQuery = search.trim().toLowerCase();

    const filteredProjects = realProjects
        .filter((project) => {

            const searchableText = [
                project.title,
                project.description,
                ...project.technologies.map(
                    (item) => item.name,
                ),
            ].join(' ').toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            const matchesCategory =
                category === 'all' ||
                project.category === category;

            const matchesTechnology =
                technology === 'all' ||
                project.technologies.some(
                    (item) => item.name === technology,
                );

            const matchesStatus =
                status === 'all' ||
                project.status === status;

            const matchesFeatured =
                !featuredOnly || project.featured;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesTechnology &&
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

            return (
                Number(b.featured) -
                Number(a.featured)
            );
        });

    /* =====================================
       RESET FILTERS
    ===================================== */

    const resetFilters = () => {

        setSearch('');
        setCategory('all');
        setTechnology('all');
        setStatus('all');
        setFeaturedOnly(false);
        setSortBy('featured');
    };

    const { rootRef, exitsRef, capture } = useProjectsMotion(
        JSON.stringify([viewMode, ...filteredProjects.map((project) => project.id)]),
    );

    const hasActiveFilters =
        search.trim() !== '' ||
        category !== 'all' ||
        technology !== 'all' ||
        status !== 'all' ||
        featuredOnly ||
        sortBy !== 'featured';

    return (
        <section
            className="portfolio-section project-explorer-section"
            aria-label="Explore projects"
            data-projects-motion
            ref={rootRef}
        >

            <div className="portfolio-container">

                {/* GitHub Profile */}

                <div className="project-explorer-intro">

                    <div>

                        <h2>Explore My Projects</h2>

                        <p>
                            Browse my software applications,
                            academic projects and development work.
                        </p>

                    </div>

                    <SocialLinks platforms={['github']} />

                </div>

                {/* Advanced Filter Panel */}

                <div className="project-explorer-panel" onChangeCapture={capture} onClickCapture={capture}>

                    <div className="project-filter-heading">

                        <SlidersHorizontal size={20} />

                        <h3>Search & Filter Projects</h3>

                    </div>

                    {/* Search Input */}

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
                            placeholder="Search projects, descriptions or technologies..."
                            aria-label="Search projects"
                        />

                    </div>

                    {/* Filter Selects */}

                    <div className="project-filter-grid">

                        <label className="project-filter-field">

                            <span>Category</span>

                            <select
                                value={category}
                                onChange={(event) =>
                                    setCategory(
                                        event.target.value as
                                            ProjectCategory | 'all',
                                    )
                                }
                            >

                                {availableCategories.map(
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

                        <label className="project-filter-field">

                            <span>Technology</span>

                            <select
                                value={technology}
                                onChange={(event) =>
                                    setTechnology(
                                        event.target.value,
                                    )
                                }
                            >

                                <option value="all">
                                    All Technologies
                                </option>

                                {availableTechnologies.map(
                                    (item) => (
                                        <option
                                            key={item}
                                            value={item}
                                        >
                                            {item}
                                        </option>
                                    ),
                                )}

                            </select>

                        </label>

                        <label className="project-filter-field">

                            <span>Project Status</span>

                            <select
                                value={status}
                                onChange={(event) =>
                                    setStatus(
                                        event.target.value as
                                            ProjectStatus | 'all',
                                    )
                                }
                            >

                                <option value="all">
                                    All Statuses
                                </option>

                                <option value="completed">
                                    Completed
                                </option>

                                <option value="in-development">
                                    In Development
                                </option>

                                <option value="planned">
                                    Planned
                                </option>

                            </select>

                        </label>

                        <label className="project-filter-field">

                            <span>Sort Projects</span>

                            <select
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(
                                        event.target.value as ProjectSort,
                                    )
                                }
                            >

                                <option value="featured">
                                    Featured First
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

                    {/* Additional Filters */}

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

                            Featured Projects Only

                        </label>

                        <button
                            type="button"
                            className="project-reset-button"
                            onClick={resetFilters}
                            disabled={!hasActiveFilters}
                        >

                            <RotateCcw size={16} />

                            Clear All Filters

                        </button>

                    </div>

                </div>

                {/* Results Toolbar */}

                <div className="project-results-toolbar" onClickCapture={capture}>

                    <p aria-live="polite">

                        Showing{' '}

                        <strong>
                            {filteredProjects.length}
                        </strong>

                        {' '}of{' '}

                        <strong>
                            {realProjects.length}
                        </strong>

                        {' '}projects

                    </p>

                    <div
                        className="project-view-switch"
                        role="group"
                        aria-label="Project display mode"
                    >
                        <button type="button" className={'portfolio-wall-view-trigger' + (viewMode === 'wall' ? ' project-view-active' : '')} aria-label="3D Wall view" aria-pressed={viewMode === 'wall'} onClick={() => setViewMode('wall')}>3D Wall</button>

                        <button
                            type="button"
                            aria-label="Grid view"
                            aria-pressed={viewMode === 'grid'}
                            onClick={() => setViewMode('grid')}
                            className={
                                viewMode === 'grid'
                                    ? 'project-view-active'
                                    : ''
                            }
                        >
                            <LayoutGrid size={19} />
                        </button>

                        <button
                            type="button"
                            aria-label="List view"
                            aria-pressed={viewMode === 'list'}
                            onClick={() => setViewMode('list')}
                            className={
                                viewMode === 'list'
                                    ? 'project-view-active'
                                    : ''
                            }
                        >
                            <List size={21} />
                        </button>

                    </div>

                </div>

                <ProjectScreenshotShelf projects={filteredProjects} />

                {/* Project Results */}

                {filteredProjects.length > 0 && viewMode === 'wall' ? (<PortfolioProjectWall projects={filteredProjects} preferredTechnology={technology} />) : filteredProjects.length > 0 ? (

                    <div
                        className={
                            `project-explorer-results ${
                                viewMode === 'list'
                                    ? 'project-results-list'
                                    : 'project-results-grid'
                            }`
                        }
                    >

                        {filteredProjects.map((project) => (

                            <div
                                key={project.id}
                                className="projects-motion-item"
                                data-projects-motion-id={project.id}
                            >
                                <ProjectCard project={project} animateCover={viewMode === 'grid'} />
                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="projects-empty" onClickCapture={capture}>

                        <FolderOpen size={50} />

                        <h3>No Matching Projects</h3>

                        <p>
                            Try another search or change
                            your selected filters.
                        </p>

                        <button
                            type="button"
                            className="portfolio-btn-outline"
                            onClick={resetFilters}
                        >
                            Clear All Filters
                        </button>

                    </div>

                )}

            </div>

            <div className="projects-motion-exits" aria-hidden="true" ref={exitsRef} />
        </section>
    );
}