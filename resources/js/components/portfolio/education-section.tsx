import { Link } from '@inertiajs/react';

import {
    GraduationCap,
    ArrowRight,
    BookOpen,
} from 'lucide-react';

import EducationCard from
    '@/components/portfolio/education-card';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';

/* =========================================
   PROFESSIONAL EDUCATION SECTION
========================================= */

interface EducationSectionProps {
    showEducationButton?: boolean;
}

export default function EducationSection({
    showEducationButton = true,
}: EducationSectionProps) {

    const { education: portfolioEducation } =
    usePortfolioEducation();

    return (
        <section
            id="education"
            className="portfolio-section education-section"
            aria-labelledby="education-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="education-heading">

                    <span className="education-eyebrow">

                        <GraduationCap size={16} />

                        MY ACADEMIC JOURNEY

                    </span>

                    <h2 id="education-heading">

                        Education &{' '}

                        <span className="portfolio-gradient-text">

                            Development

                        </span>

                    </h2>

                    <p>

                        Building a strong academic foundation
                        in science, engineering, technology
                        and modern software development.

                    </p>

                </div>

                {/* Education Timeline */}

                {portfolioEducation.length > 0 ? (

                    <div className="education-timeline">

                        {portfolioEducation.map((education) => (

                            <EducationCard
                                key={education.id}
                                education={education}
                            />

                        ))}

                    </div>

                ) : (

                    <div className="education-empty">

                        <BookOpen size={48} />

                        <h3>No Education Records Available</h3>

                        <p>

                            Academic information will be
                            published soon.

                        </p>

                    </div>

                )}

                {/* Bottom CTA */}

                {showEducationButton && (

                <div className="education-bottom">

                    <p>

                        Every academic milestone is another
                        step towards becoming a better
                        software engineer.

                    </p>

                    <Link
                        href="/education"
                        className="portfolio-btn-outline"
                    >

                        View Academic Journey

                        <ArrowRight size={18} />

                    </Link>

                </div>

            )}

            </div>

        </section>
    );
}