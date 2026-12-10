import { useImmersiveMode } from '@/components/portfolio/immersive-mode';
import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Link } from '@inertiajs/react';
import SocialLinks from '@/components/portfolio/social-links';
import PortraitWireframe from '@/components/portfolio/final-scene-motion/portrait-wireframe';

import {
    UserRound,
    ArrowUpRight,
    MapPin,
    GraduationCap,
    Target,
    Code2,
    Layers3,
    Database,
    BrainCircuit,
    BriefcaseBusiness,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';
/* =========================================
   ABOUT ICON MAPPING
========================================= */

const aboutIcons: Record<string, LucideIcon> = {
    location: MapPin,
    education: GraduationCap,
    career: BriefcaseBusiness,
    development: Code2,
    architecture: Layers3,
    database: Database,
    ai: BrainCircuit,
};

/* =========================================
   ABOUT SECTION
========================================= */

interface AboutSectionProps {
    showAboutButton?: boolean;
}

export default function AboutSection({
    showAboutButton = true,
}: AboutSectionProps) {
    const immersive = useImmersiveMode();
    const { about: portfolioAbout } = usePortfolioContent();

    const { profile: portfolioProfile } =
        usePortfolioProfile();
    if (!portfolioAbout) return null;
    return (
        <section
            id="about-me"
            className="portfolio-section about-section"
            aria-labelledby="about-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="about-heading">

                    <span className="about-eyebrow">
                        <UserRound size={16} />
                        GET TO KNOW ME
                    </span>

                    <h2 id="about-heading">
                        The Developer{' '}
                        <span className="portfolio-gradient-text">
                            Behind the Code
                        </span>
                    </h2>

                    <p>
                        Building reliable software with curiosity, discipline and purpose.
                    </p>

                </div>

                {/* Main About Content */}

                <div className="about-grid">

                    {/* Profile Image */}

                    <div className="about-visual refined-about-visual">

                        <div className="about-image-decoration" />
                        {immersive && <span className="about-orbit" aria-hidden="true"/>}

                        <div className="about-image-card">

                           {(immersive || portfolioProfile.aboutImage) ? (
                                <img
                                    src={immersive ? "/immersive/burhan-portrait.webp" : portfolioProfile.aboutImage ?? undefined}
                                    alt={portfolioProfile.name}
                                    className="about-image"
                                    loading="lazy"
                                />
                            ) : (
                                <div className="about-placeholder">

                                    <UserRound
                                        size={100}
                                        strokeWidth={1}
                                        aria-hidden="true"
                                    />

                                    <span>
                                        Professional photograph
                                    </span>

                                </div>
                            )}
                            {!showAboutButton && <PortraitWireframe />}

                        </div>

                        <div className="about-profile-label">

                            <GraduationCap size={28} />

                            <div>
                                <strong>
                                    Software Engineering
                                </strong>

                                <span>
                                    Student & Developer
                                </span>
                            </div>

                        </div>

                    </div>

                    {/* Professional Introduction */}

                    <div className="about-content">

                        <h3>
                            {portfolioAbout.heading}
                        </h3>

                        <div className="about-paragraphs">

                            {portfolioAbout.paragraphs.map(
                                (paragraph) => (
                                    <p key={paragraph}>
                                        {paragraph}
                                    </p>
                                ),
                            )}

                        </div>

                        {/* Personal Details */}

                        <div className="about-details">

                            {portfolioAbout.details.map(
                                (detail) => {

                                    const Icon =
                                        aboutIcons[detail.icon] ??
                                        UserRound;

                                    return (
                                        <div
                                            key={detail.id}
                                            className="about-detail"
                                        >

                                            <div className="about-detail-icon">
                                                <Icon size={20} />
                                            </div>

                                            <div>

                                                <span>
                                                    {detail.label}
                                                </span>

                                                <strong>
                                                    {detail.value}
                                                </strong>

                                            </div>

                                        </div>
                                    );

                                },
                            )}

                        </div>

                        {/* Career Objective */}

                        <div className="about-objective">

                            <Target
                                size={24}
                                aria-hidden="true"
                            />

                            <div>

                                <h4>Career Objective</h4>

                                <p>
                                    {portfolioAbout.careerObjective}
                                </p>

                            </div>

                        </div>

                        {/* CTA */}

                        <div className="about-actions">

                            {showAboutButton && (

                        <Link
                            href="/about"
                            className="portfolio-btn-primary"
                        >
                            More About Me
                            <ArrowUpRight size={18} />
                        </Link>

                    )}

                            <Link
                                href="/contact"
                                className="portfolio-btn-outline"
                            >
                                Let's Connect
                            </Link>

                        </div>
                        <SocialLinks />

                    </div>

                </div>

                {/* Specializations */}

                <div className="about-specializations">

                    <div className="about-specializations-heading">

                        <h3>What I Focus On</h3>

                        <p>
                            Key areas of my professional
                            development and technical interests.
                        </p>

                    </div>

                    <div className="about-specializations-grid">

                        {portfolioAbout.specializations.map(
                            (specialization) => {

                                const Icon =
                                    aboutIcons[specialization.icon] ??
                                    Code2;

                                return (
                                    <article
                                        key={specialization.id}
                                        className="about-specialization-card"
                                    >

                                        <div className="about-specialization-icon">

                                            <Icon size={28} />

                                        </div>

                                        <h4>
                                            {specialization.title}
                                        </h4>

                                        <p>
                                            {specialization.description}
                                        </p>

                                    </article>
                                );

                            },
                        )}

                    </div>

                </div>

            </div>

        </section>
    );
}