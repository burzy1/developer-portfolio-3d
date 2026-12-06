import { useRef, useState } from 'react';

import {
    CarFront,
    CalendarCheck,
    LayoutDashboard,
    Ticket,
    Search,
    BrainCircuit,
    Star,
    ShieldCheck,
    Users,
    Database,
    Layers,
    Clock,
    Target,
    ChartNoAxesCombined,
    Globe,
    Code2,
    Lightbulb,
    CheckCircle2,
    ArrowDown,
    BookOpen,
    ImageIcon,
    X,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    PortfolioProject,
    ProjectCaseStudy,
    ProjectScreenshot,
} from '@/types/portfolio';

interface ProjectCaseStudyProps {
    project: PortfolioProject;
    caseStudy?: ProjectCaseStudy;
}

/* =========================================
   FEATURE ICON MAPPING
========================================= */

const featureIcons: Record<string, LucideIcon> = {
    car: CarFront,
    booking: CalendarCheck,
    dashboard: LayoutDashboard,
    coupon: Ticket,
    search: Search,
    ai: BrainCircuit,
    reviews: Star,
    security: ShieldCheck,
    users: Users,
    database: Database,
    layers: Layers,
    clock: Clock,
    target: Target,
    chart: ChartNoAxesCombined,
    globe: Globe,
};

/* =========================================
   REUSABLE CASE STUDY
========================================= */

export default function ProjectCaseStudyContent({
    project,
    caseStudy,
}: ProjectCaseStudyProps) {

    const dialogRef =
        useRef<HTMLDialogElement | null>(null);

    const [selectedImage, setSelectedImage] =
        useState<ProjectScreenshot | null>(null);

    const openScreenshot = (
        screenshot: ProjectScreenshot,
    ) => {
        setSelectedImage(screenshot);
        dialogRef.current?.showModal();
    };

    return (
        <div className="case-study-content">

            {/* PROJECT OVERVIEW */}

            <section
                id="project-overview"
                className="case-study-section"
            >

                <h2>Project Overview</h2>

                <p>
                    {caseStudy?.overview ??
                        project.description}
                </p>

                {caseStudy && (

                    <div className="case-study-problem-grid">

                        {caseStudy.problemStatement && (

                            <article className="case-study-info-card">

                                <Target size={26} />

                                <h3>Problem Statement</h3>

                                <p>
                                    {caseStudy.problemStatement}
                                </p>

                            </article>

                        )}

                        {caseStudy.proposedSolution && (

                            <article className="case-study-info-card">

                                <Lightbulb size={26} />

                                <h3>Proposed Solution</h3>

                                <p>
                                    {caseStudy.proposedSolution}
                                </p>

                            </article>

                        )}

                    </div>

                )}

            </section>

            {/* PROJECT FEATURES */}

            {caseStudy &&
                caseStudy.features.length > 0 && (

                <section
                    id="project-features"
                    className="case-study-section"
                >

                    <h2>Major Features</h2>

                    <div className="case-study-features-grid">

                        {caseStudy.features.map((feature) => {

                            const Icon =
                                featureIcons[feature.icon] ??
                                Code2;

                            return (

                                <article
                                    key={feature.id}
                                    className="case-study-info-card"
                                >

                                    <div className="case-study-feature-icon">

                                        <Icon size={26} />

                                    </div>

                                    <h3>{feature.title}</h3>

                                    <p>{feature.description}</p>

                                </article>

                            );
                        })}

                    </div>

                </section>

            )}

            {/* SYSTEM ARCHITECTURE */}

            {caseStudy &&
                caseStudy.architecture.length > 0 && (

                <section
                    id="project-architecture"
                    className="case-study-section"
                >

                    <h2>System Architecture</h2>

                    <p>
                        A conceptual overview of the
                        application's architectural layers.
                    </p>

                    <div className="case-study-architecture">

                        {caseStudy.architecture.map(
                            (layer, index) => (

                                <div key={layer.id}>

                                    <article className="case-study-architecture-layer">

                                        <span>
                                            LAYER {index + 1}
                                        </span>

                                        <h3>{layer.title}</h3>

                                        <p>{layer.description}</p>

                                        <div className="case-study-tags">

                                            {layer.technologies.map(
                                                (technology) => (

                                                    <span key={technology}>
                                                        {technology}
                                                    </span>

                                                ),
                                            )}

                                        </div>

                                    </article>

                                    {index <
                                        caseStudy.architecture.length - 1 && (

                                        <div className="case-study-architecture-arrow">

                                            <ArrowDown size={24} />

                                        </div>

                                    )}

                                </div>

                            ),
                        )}

                    </div>

                </section>

            )}

            {/* DATABASE ENTITIES */}

            {caseStudy &&
                caseStudy.databaseEntities.length > 0 && (

                <section
                    id="project-database"
                    className="case-study-section"
                >

                    <h2>Database Design</h2>

                    <p>
                        Major data entities used within
                        the application.
                    </p>

                    <div className="case-study-database-grid">

                        {caseStudy.databaseEntities.map(
                            (entity) => (

                                <div
                                    key={entity}
                                    className="case-study-database-item"
                                >

                                    <Database size={20} />

                                    <span>{entity}</span>

                                </div>

                            ),
                        )}

                    </div>

                </section>

            )}

            {/* DESIGN PATTERNS */}

            {caseStudy &&
                caseStudy.designPatterns.length > 0 && (

                <section
                    id="project-design"
                    className="case-study-section"
                >

                    <h2>Architecture & Design Approaches</h2>

                    <div className="case-study-tags">

                        {caseStudy.designPatterns.map(
                            (pattern) => (

                                <span key={pattern}>
                                    {pattern}
                                </span>

                            ),
                        )}

                    </div>

                </section>

            )}

            {/* CHALLENGES AND SOLUTIONS */}

            {caseStudy &&
                caseStudy.challenges.length > 0 && (

                <section
                    id="project-challenges"
                    className="case-study-section"
                >

                    <h2>Challenges & Solutions</h2>

                    <div className="case-study-challenges">

                        {caseStudy.challenges.map(
                            (challenge) => (

                                <article
                                    key={challenge.id}
                                    className="case-study-challenge"
                                >

                                    <h3>

                                        Challenge {challenge.id}

                                    </h3>

                                    <p>{challenge.challenge}</p>

                                    <div className="case-study-solution">

                                        <strong>Solution Approach</strong>

                                        <p>{challenge.solution}</p>

                                    </div>

                                </article>

                            ),
                        )}

                    </div>

                </section>

            )}

            {/* SECURITY */}

            {caseStudy &&
                caseStudy.securityPractices.length > 0 && (

                <section
                    id="project-security"
                    className="case-study-section"
                >

                    <h2>Security Practices</h2>

                    <ul className="case-study-checklist">

                        {caseStudy.securityPractices.map(
                            (practice) => (

                                <li key={practice}>

                                    <ShieldCheck size={20} />

                                    <span>{practice}</span>

                                </li>

                            ),
                        )}

                    </ul>

                </section>

            )}

            {/* SCREENSHOT GALLERY */}

            <section
                id="project-gallery"
                className="case-study-section"
            >

                <h2>Project Gallery</h2>

                {caseStudy &&
                    caseStudy.screenshots.length > 0 ? (

                    <div className="case-study-gallery">

                        {caseStudy.screenshots.map(
                            (screenshot) => (

                                <button
                                    key={screenshot.id}
                                    type="button"
                                    className="case-study-gallery-item"
                                    onClick={() =>
                                        openScreenshot(screenshot)
                                    }
                                >

                                    <img
                                        src={screenshot.image}
                                        alt={screenshot.caption}
                                        loading="lazy" decoding="async"
                                    />

                                    <span>
                                        {screenshot.caption}
                                    </span>

                                </button>

                            ),
                        )}

                    </div>

                ) : (

                    <div className="case-study-gallery-empty">

                        <ImageIcon size={44} />

                        <h3>Project Screenshots Coming Soon</h3>

                        <p>
                            Application screenshots will
                            be published here.
                        </p>

                    </div>

                )}

            </section>

            {/* LEARNING OUTCOMES */}

            {caseStudy &&
                caseStudy.learningOutcomes.length > 0 && (

                <section
                    id="project-learning"
                    className="case-study-section"
                >

                    <h2>Learning Outcomes</h2>

                    <ul className="case-study-checklist">

                        {caseStudy.learningOutcomes.map(
                            (outcome) => (

                                <li key={outcome}>

                                    <CheckCircle2 size={20} />

                                    <span>{outcome}</span>

                                </li>

                            ),
                        )}

                    </ul>

                </section>

            )}

            {/* INCOMPLETE CASE STUDY */}

            {!caseStudy && (

                <div className="case-study-gallery-empty">

                    <BookOpen size={36} />

                    <h3>Detailed Case Study Coming Soon</h3>

                    <p>
                        Additional technical documentation,
                        project features and development
                        insights will be added later.
                    </p>

                </div>

            )}

            {/* SCREENSHOT MODAL */}

            <dialog
                ref={dialogRef}
                className="case-study-dialog"
                aria-label="Project screenshot preview"
            >

                <div className="case-study-dialog-header">

                    <h3>
                        {selectedImage?.caption}
                    </h3>

                    <button
                        type="button"
                        aria-label="Close screenshot"
                        onClick={() =>
                            dialogRef.current?.close()
                        }
                    >

                        <X size={24} />

                    </button>

                </div>

                {selectedImage && (

                    <img
                        src={selectedImage.image}
                        alt={selectedImage.caption}
                    />

                )}

            </dialog>

        </div>
    );
}