import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useState } from 'react';

import {
    BriefcaseBusiness,
    Search,
    RotateCcw,
    FolderOpen,
} from 'lucide-react';

import ServiceCard from
    '@/components/portfolio/service-card';

import { serviceCategories } from '@/config/portfolio-services';

import type {
    ServiceCategory,
} from '@/types/portfolio';

/* =========================================
   SERVICE EXPLORER
========================================= */

export default function ServiceExplorer() {
    const { services: portfolioServices } = usePortfolioContent();


    const [search, setSearch] = useState('');

    const [category, setCategory] =
        useState<ServiceCategory | 'all'>('all');

    const [featuredOnly, setFeaturedOnly] =
        useState(false);

    const services = portfolioServices.filter(
        (service) => !service.isPlaceholder,
    );

    const searchQuery =
        search.trim().toLowerCase();

    /* =====================================
       SEARCH & FILTERING
    ===================================== */

    const filteredServices = services.filter(
        (service) => {

            const searchableText = [
                service.title,
                service.shortDescription,
                service.description,
                ...service.technologies,
                ...service.deliverables,
            ].join(' ').toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            const matchesCategory =
                category === 'all' ||
                service.category === category;

            const matchesFeatured =
                !featuredOnly ||
                service.featured;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesFeatured
            );
        },
    );

    const resetFilters = () => {

        setSearch('');
        setCategory('all');
        setFeaturedOnly(false);
    };

    return (
        <section
            id="professional-services"
            className="portfolio-section services-section"
            aria-labelledby="services-heading"
        >

            <div className="portfolio-container">

                {/* SECTION HEADING */}

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <BriefcaseBusiness size={16} />

                        SOFTWARE DEVELOPMENT SOLUTIONS

                    </span>

                    <h2 id="services-heading">

                        Explore My{' '}

                        <span className="portfolio-gradient-text">

                            Services

                        </span>

                    </h2>

                    <p>

                        Explore development services and
                        technical capabilities based on my
                        projects and continuous learning.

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
                            placeholder="Search services or technologies..."
                            aria-label="Search services"
                        />

                    </div>

                    {/* CATEGORY FILTERS */}

                    <div
                        className="experience-filters"
                        role="group"
                        aria-label="Service categories"
                    >

                        {serviceCategories.map((item) => {

                            const count =
                                item.value === 'all'
                                    ? services.length
                                    : services.filter(
                                        (service) =>
                                            service.category ===
                                            item.value,
                                    ).length;

                            return (

                                <button
                                    key={item.value}
                                    type="button"
                                    aria-pressed={
                                        category === item.value
                                    }
                                    className={`experience-filter ${
                                        category === item.value
                                            ? 'experience-filter-active'
                                            : ''
                                    }`}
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

                            Featured Services Only

                        </label>

                        <button
                            type="button"
                            className="project-reset-button"
                            onClick={resetFilters}
                            disabled={
                                !search &&
                                category === 'all' &&
                                !featuredOnly
                            }
                        >

                            <RotateCcw size={16} />

                            Clear All Filters

                        </button>

                    </div>

                </div>

                {/* RESULTS COUNT */}

                <div className="project-results-toolbar">

                    <p aria-live="polite">

                        Showing{' '}

                        <strong>
                            {filteredServices.length}
                        </strong>

                        {' '}of{' '}

                        <strong>
                            {services.length}
                        </strong>

                        {' '}services

                    </p>

                </div>

                {/* SERVICE CARDS */}

                {filteredServices.length > 0 ? (

                    <div className="services-grid">

                        {filteredServices.map((service) => (

                            <ServiceCard
                                key={service.id}
                                service={service}
                            />

                        ))}

                    </div>

                ) : (

                    <div className="experience-empty">

                        <FolderOpen size={48} />

                        <h3>No Matching Services</h3>

                        <p>
                            Try another search or category.
                        </p>

                        <button
                            type="button"
                            className="portfolio-btn-outline"
                            onClick={resetFilters}
                        >

                            View All Services

                        </button>

                    </div>

                )}

            </div>

        </section>
    );
}
