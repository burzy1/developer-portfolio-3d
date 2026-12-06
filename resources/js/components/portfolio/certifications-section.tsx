import { useState } from 'react';

import { Link } from '@inertiajs/react';

import {
    Award,
    ArrowRight,
    FolderOpen,
} from 'lucide-react';

import CertificateCard from
    '@/components/portfolio/certificate-card';

import {
    certificationCategories,
} from '@/config/portfolio-certifications';

import usePortfolioCertifications from
    '@/hooks/use-portfolio-certifications';

import type {
    CertificationCategory,
} from '@/types/portfolio';

/* =========================================
   CERTIFICATIONS SECTION
========================================= */

export default function CertificationsSection() {
    const {
        certifications: portfolioCertifications,
        } = usePortfolioCertifications();

    const [activeCategory, setActiveCategory] =
        useState<CertificationCategory | 'all'>('all');

    const featuredCertifications =
        portfolioCertifications.filter(
            (certification) => certification.featured,
        );

    const availableCategories =
        certificationCategories.filter(
            (category) =>
                category.value === 'all' ||
                featuredCertifications.some(
                    (certification) =>
                        certification.category === category.value,
                ),
        );

    const filteredCertifications =
        activeCategory === 'all'
            ? featuredCertifications
            : featuredCertifications.filter(
                (certification) =>
                    certification.category === activeCategory,
            );

    const getCategoryCount = (
        category: CertificationCategory | 'all',
    ): number => {

        if (category === 'all') {
            return featuredCertifications.length;
        }

        return featuredCertifications.filter(
            (certification) =>
                certification.category === category,
        ).length;
    };

    return (
        <section
            id="certifications"
            className="portfolio-section certifications-section"
            aria-labelledby="certifications-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="certifications-heading">

                    <span className="certifications-eyebrow">

                        <Award size={16} />

                        CONTINUOUS PROFESSIONAL LEARNING

                    </span>

                    <h2 id="certifications-heading">

                        Certifications &{' '}

                        <span className="portfolio-gradient-text">

                            Credentials

                        </span>

                    </h2>

                    <p>

                        Expanding technical knowledge and
                        strengthening professional skills
                        through continuous learning.

                    </p>

                </div>

                {/* Category Filters */}

                <div
                    className="certifications-filters"
                    role="group"
                    aria-label="Filter certifications"
                >

                    {availableCategories.map((category) => (

                        <button
                            key={category.value}
                            type="button"
                            onClick={() =>
                                setActiveCategory(category.value)
                            }
                            aria-pressed={
                                activeCategory === category.value
                            }
                            className={`certifications-filter ${
                                activeCategory === category.value
                                    ? 'certifications-filter-active'
                                    : ''
                            }`}
                        >

                            {category.label}

                            <span>
                                {getCategoryCount(category.value)}
                            </span>

                        </button>

                    ))}

                </div>

                {/* Results Count */}

                <p
                    className="certifications-results"
                    aria-live="polite"
                >

                    Showing {filteredCertifications.length} of{' '}
                    {featuredCertifications.length} featured certifications

                </p>

                {/* Certificate Cards */}

                {filteredCertifications.length > 0 ? (

                    <div className="certifications-grid">

                        {filteredCertifications.map(
                            (certification) => (

                                <CertificateCard
                                    key={certification.id}
                                    certification={certification}
                                />

                            ),
                        )}

                    </div>

                ) : (

                    <div className="certifications-empty">

                        <FolderOpen
                            size={48}
                            strokeWidth={1.4}
                        />

                        <h3>No Certifications Available</h3>

                        <p>
                            Certifications will be added soon.
                        </p>

                    </div>

                )}

                {/* Bottom CTA */}

                <div className="certifications-bottom">

                    <p>

                        Explore my professional learning
                        journey and technical credentials.

                    </p>

                    <Link
                        href="/certifications"
                        className="portfolio-btn-primary"
                    >

                        View All Certifications

                        <ArrowRight size={18} />

                    </Link>

                </div>

            </div>

        </section>
    );
}