import { useState } from 'react';

import {
    Award,
    Building2,
    CalendarCheck,
    Search,
    SlidersHorizontal,
    RotateCcw,
    FolderOpen,
} from 'lucide-react';

import CertificateCard from
    '@/components/portfolio/certificate-card';

import {
    certificationCategories,
} from '@/config/portfolio-certifications';

import usePortfolioCertifications from
    '@/hooks/use-portfolio-certifications';

import {
    getCertificationValidity,
} from '@/utils/portfolio/certification';

import type {
    CertificationValidity,
} from '@/utils/portfolio/certification';

import type {
    CertificationCategory,
} from '@/types/portfolio';

/* =========================================
   FILTER TYPES
========================================= */

type CertificateSort =
    | 'newest'
    | 'oldest'
    | 'title-asc'
    | 'title-desc';

/* =========================================
   CERTIFICATION EXPLORER
========================================= */

export default function CertificationExplorer() {
    const {
        certifications: portfolioCertifications,
    } = usePortfolioCertifications();

    /* REAL CERTIFICATE RECORDS */

    const realCertifications =
        portfolioCertifications.filter(
            (certification) => !certification.isPlaceholder,
        );

    const availableCategories =
        certificationCategories.filter(
            (category) =>
                category.value === 'all' ||
                realCertifications.some(
                    (certification) =>
                        certification.category === category.value,
                ),
        );

    const availableIssuers = Array.from(
        new Set(
            realCertifications.map(
                (certification) => certification.issuer,
            ),
        ),
    ).sort((a, b) => a.localeCompare(b));

    const [search, setSearch] = useState('');

    const [category, setCategory] =
        useState<CertificationCategory | 'all'>('all');

    const [issuer, setIssuer] =
        useState('all');

    const [validity, setValidity] =
        useState<CertificationValidity | 'all'>('all');

    const [sortBy, setSortBy] =
        useState<CertificateSort>('newest');

    const [featuredOnly, setFeaturedOnly] =
        useState(false);

    /* =====================================
       CERTIFICATION STATISTICS
    ===================================== */

    const statistics = [
        {
            id: 1,
            label: 'Total Certifications',
            value: realCertifications.length,
            icon: Award,
        },
        {
            id: 2,
            label: 'Issuing Organizations',
            value: availableIssuers.length,
            icon: Building2,
        },
        {
            id: 3,
            label: 'Within Validity Period',
            value: realCertifications.filter(
                (certification) =>
                    getCertificationValidity(
                        certification,
                    ) === 'active',
            ).length,
            icon: CalendarCheck,
        },
    ];

    /* =====================================
       SEARCH AND FILTERING
    ===================================== */

    const searchQuery =
        search.trim().toLowerCase();

    const filteredCertifications =
        realCertifications.filter((certification) => {

            const searchableText = [
                certification.title,
                certification.issuer,
                certification.description,
                ...certification.skills,
            ].join(' ').toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            const matchesCategory =
                category === 'all' ||
                certification.category === category;

            const matchesIssuer =
                issuer === 'all' ||
                certification.issuer === issuer;

            const matchesValidity =
                validity === 'all' ||
                getCertificationValidity(
                    certification,
                ) === validity;

            const matchesFeatured =
                !featuredOnly ||
                certification.featured;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesIssuer &&
                matchesValidity &&
                matchesFeatured
            );

        }).sort((a, b) => {

            if (sortBy === 'title-asc') {
                return a.title.localeCompare(b.title);
            }

            if (sortBy === 'title-desc') {
                return b.title.localeCompare(a.title);
            }

            if (!a.issueDate) {
                return b.issueDate ? 1 : 0;
            }

            if (!b.issueDate) {
                return -1;
            }

            if (sortBy === 'oldest') {
                return a.issueDate.localeCompare(
                    b.issueDate,
                );
            }

            return b.issueDate.localeCompare(
                a.issueDate,
            );
        });

    /* =====================================
       RESET FILTERS
    ===================================== */

    const resetFilters = () => {
        setSearch('');
        setCategory('all');
        setIssuer('all');
        setValidity('all');
        setSortBy('newest');
        setFeaturedOnly(false);
    };

    const hasActiveFilters =
        search.trim() !== '' ||
        category !== 'all' ||
        issuer !== 'all' ||
        validity !== 'all' ||
        sortBy !== 'newest' ||
        featuredOnly;

    return (
        <section
            className="portfolio-section certification-explorer-section"
            aria-label="Explore certifications"
        >

            <div className="portfolio-container">

                {/* CERTIFICATION STATISTICS */}

                <div className="certification-overview-grid">

                    {statistics.map((statistic) => {

                        const Icon = statistic.icon;

                        return (
                            <article
                                key={statistic.id}
                                className="certification-overview-card"
                            >

                                <div className="certification-overview-icon">

                                    <Icon size={28} />

                                </div>

                                <strong>

                                    {statistic.value}

                                </strong>

                                <h3>

                                    {statistic.label}

                                </h3>

                            </article>
                        );
                    })}

                </div>

                {/* INTRODUCTION */}

                <div className="project-explorer-intro">

                    <div>

                        <h2>Explore My Certifications</h2>

                        <p>
                            Browse my technical credentials,
                            learning achievements and
                            professional development.
                        </p>

                    </div>

                </div>

                {/* FILTER PANEL */}

                <div className="project-explorer-panel">

                    <div className="project-filter-heading">

                        <SlidersHorizontal size={20} />

                        <h3>Search & Filter Certifications</h3>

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
                            placeholder="Search certificates, organizations or skills..."
                            aria-label="Search certifications"
                        />

                    </div>

                    {/* FILTER OPTIONS */}

                    <div className="project-filter-grid">

                        {/* CATEGORY */}

                        <label className="project-filter-field">

                            <span>Category</span>

                            <select
                                value={category}
                                onChange={(event) =>
                                    setCategory(
                                        event.target.value as
                                            CertificationCategory | 'all',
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

                        {/* ISSUER */}

                        <label className="project-filter-field">

                            <span>Issuing Organization</span>

                            <select
                                value={issuer}
                                onChange={(event) =>
                                    setIssuer(event.target.value)
                                }
                            >

                                <option value="all">
                                    All Organizations
                                </option>

                                {availableIssuers.map(
                                    (organization) => (

                                        <option
                                            key={organization}
                                            value={organization}
                                        >
                                            {organization}
                                        </option>

                                    ),
                                )}

                            </select>

                        </label>

                        {/* VALIDITY */}

                        <label className="project-filter-field">

                            <span>Validity Status</span>

                            <select
                                value={validity}
                                onChange={(event) =>
                                    setValidity(
                                        event.target.value as
                                            CertificationValidity | 'all',
                                    )
                                }
                            >

                                <option value="all">
                                    All Statuses
                                </option>

                                <option value="active">
                                    Within Validity Period
                                </option>

                                <option value="expired">
                                    Expired
                                </option>

                                <option value="unknown">
                                    Validity Not Specified
                                </option>

                            </select>

                        </label>

                        {/* SORTING */}

                        <label className="project-filter-field">

                            <span>Sort Certifications</span>

                            <select
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(
                                        event.target.value as
                                            CertificateSort,
                                    )
                                }
                            >

                                <option value="newest">
                                    Newest First
                                </option>

                                <option value="oldest">
                                    Oldest First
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

                    {/* ADDITIONAL FILTERS */}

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

                            Featured Certifications Only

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

                {/* RESULTS COUNT */}

                <div className="project-results-toolbar">

                    <p aria-live="polite">

                        Showing{' '}

                        <strong>
                            {filteredCertifications.length}
                        </strong>

                        {' '}of{' '}

                        <strong>
                            {realCertifications.length}
                        </strong>

                        {' '}certifications

                    </p>

                </div>

                {/* CERTIFICATION RESULTS */}

                {filteredCertifications.length > 0 ? (

                    <div className="certifications-grid">

                        {filteredCertifications.map(
                            (certification) => (

                                <CertificateCard
                                    key={certification.id}
                                    certification={certification}
                                    inspectIn3D
                                />

                            ),
                        )}

                    </div>

                ) : (

                    <div className="certifications-empty">

                        <FolderOpen size={50} />

                        <h3>No Matching Certifications</h3>

                        <p>
                            Try another search or change
                            your selected filters.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="portfolio-btn-outline"
                        >

                            Clear All Filters

                        </button>

                    </div>

                )}

            </div>

        </section>
    );
}