import { Head, Link } from '@inertiajs/react';
import { ProjectChapterDeck, ProjectQuickBrief } from '@/components/portfolio/final-nine/project-brief';
import { DepthPanel } from '@/components/portfolio/next-3d/panel';
import { BeforeAfter, screenshotPairs } from '@/components/portfolio/next-3d/project-tools';
import { CaseLesson, SystemStates, caseLessonDetails } from '@/components/portfolio/next-3d/case-lessons';
import { isQuizoraCover } from '@/components/portfolio/cover-transition/quizora';

import {
    ArrowLeft,
    Github,
    ExternalLink,
    Layers,
    Clock,
    Code2,
    UserRound,
    ImageIcon,
    LockKeyhole,
    FolderOpen,
} from 'lucide-react';

import PageHeader from
    '@/components/portfolio/page-header';

import ProjectCard from
    '@/components/portfolio/project-card';

import { ProjectDeviceSwitch } from '@/components/portfolio/final-project-motion/project-motion';

import ProjectCaseStudyContent from
    '@/components/portfolio/project-case-study';
import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

import type {
    PortfolioProject,
    ProjectCaseStudy,
} from '@/types/portfolio';

import { projectCategories } from '@/config/portfolio-projects';

import type {
    ProjectStatus,
} from '@/types/portfolio';

interface ProjectDetailsProps {
    slug: string;
    project: PortfolioProject;
    caseStudy: ProjectCaseStudy;
}

const statusLabels: Record<ProjectStatus, string> = {
    completed: 'Completed',
    'in-development': 'In Development',
    planned: 'Planned',
};

/* =========================================
   DYNAMIC PROJECT DETAILS PAGE
========================================= */

export default function ProjectDetails({
    project,
    caseStudy,
}: ProjectDetailsProps) {
    const { projects: portfolioProjects } = usePortfolioProjects();

    /* PROJECT NOT FOUND */

    if (!project) {

        return (
            <>

                <Head title="Project Not Found">

                    <meta
                        name="robots"
                        content="noindex"
                    />

                </Head>

                <PageHeader
                    title="Project"
                    highlightedTitle="Not Found"
                    description="The requested project is unavailable."
                    breadcrumbs={[
                        {
                            label: 'Projects',
                            href: '/projects',
                        },
                        {
                            label: 'Not Found',
                        },
                    ]}
                />

                <section className="portfolio-section">

                    <div className="portfolio-container">

                        <div className="projects-empty">

                            <FolderOpen size={55} />

                            <h2>Project Not Found</h2>

                            <p>
                                This project may have been
                                removed or renamed.
                            </p>

                            <Link
                                href="/projects"
                                className="portfolio-btn-primary"
                            >

                                <ArrowLeft size={18} />

                                Back to Projects

                            </Link>

                        </div>

                    </div>

                </section>

            </>
        );
    }

    const categoryLabel =
        projectCategories.find(
            (category) =>
                category.value === project.category,
        )?.label;

    const lesson = caseLessonDetails(project.slug);
    const screenshots = caseStudy?.screenshots ?? [];
    const relatedProjects = portfolioProjects
        .filter(
            (item) =>
                item.id !== project.id &&
                item.category === project.category &&
                !item.isPlaceholder,
        )
        .sort(
            (a, b) =>
                Number(b.featured) -
                Number(a.featured),
        )
        .slice(0, 3);

    return (
        <>

            <Head title={project.title}>

                <meta
                    name="description"
                    content={project.description}
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title={project.title}

                eyebrow={
                    project.id === 1
                        ? 'FLAGSHIP PROJECT'
                        : 'SOFTWARE DEVELOPMENT PROJECT'
                }

                description={project.description}

                breadcrumbs={[
                    {
                        label: 'Projects',
                        href: '/projects',
                    },
                    {
                        label: project.title,
                    },
                ]}

            />

            {/* PROJECT SUMMARY */}

            <section className="portfolio-section project-details-section">

                <div className="portfolio-container">

                    <Link
                        href="/projects"
                        className="case-study-back-link"
                    >

                        <ArrowLeft size={18} />

                        Back to All Projects

                    </Link>

                    {/* PROJECT COVER */}

                    <div className="case-study-cover" data-quizora-cover={isQuizoraCover(project.slug, project.image, project.title) || undefined}>

                        {project.image ? (

                            <img
                                src={project.image}
                                alt={`${project.title} screenshot`}
                            />

                        ) : (

                            <div className="case-study-cover-placeholder">

                                <ImageIcon
                                    size={68}
                                    strokeWidth={1.2}
                                />

                                <h2>{project.title}</h2>

                                <p>
                                    Project Screenshot
                                </p>

                            </div>

                        )}

                    </div>

                    {/* PROJECT METADATA */}

                    <div className="case-study-meta-grid">

                        <article className="case-study-meta-card">

                            <Layers size={24} />

                            <span>Category</span>

                            <strong>
                                {categoryLabel}
                            </strong>

                        </article>

                        <article className="case-study-meta-card">

                            <Clock size={24} />

                            <span>Status</span>

                            <strong>
                                {statusLabels[project.status]}
                            </strong>

                        </article>

                        <article className="case-study-meta-card">

                            <Code2 size={24} />

                            <span>Project Type</span>

                            <strong>
                                {caseStudy?.projectType ??
                                    'Software Project'}
                            </strong>

                        </article>

                        <article className="case-study-meta-card">

                            <UserRound size={24} />

                            <span>Development Role</span>

                            <strong>
                                {caseStudy?.role ??
                                    'Not specified'}
                            </strong>

                        </article>

                    </div>

                    {/* TECHNOLOGY STACK */}

                    <div className="case-study-stack">

                        <h2>Technology Stack</h2>

                        <div className="case-study-tags">

                            {project.technologies.map(
                                (technology) => (

                                    <span key={technology.name}>

                                        {technology.name}

                                    </span>

                                ),
                            )}

                        </div>

                    </div>

                    {/* PROJECT EXTERNAL LINKS */}

                    <div className="case-study-external-links">

                        {project.githubUrl && (

                            <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="portfolio-btn-outline"
                            >

                                <Github size={19} />

                                View Source Code

                            </a>

                        )}

                        {project.liveUrl && (

                            <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="portfolio-btn-primary"
                            >

                                <ExternalLink size={19} />

                                Live Demo

                            </a>

                        )}

                        {!project.githubUrl &&
                            project.slug ===
                                'prestige-exotic-car-rental' && (

                            <span className="case-study-private">

                                <LockKeyhole size={18} />

                                Private Source Code

                            </span>

                        )}

                    </div>

                    <ProjectQuickBrief project={project} caseStudy={caseStudy} />
                    <ProjectChapterDeck key={project.slug} caseStudy={caseStudy} />

                    <ProjectDeviceSwitch key={project.slug} screenshots={caseStudy?.screenshots ?? []} />

                    {/* REUSABLE CASE STUDY CONTENT */}

                    <ProjectCaseStudyContent
                        project={project}
                        caseStudy={caseStudy}
                    />

                </div>

            </section>

            {screenshotPairs(screenshots).length > 0 && (
                <DepthPanel id="before-after-depth" number="02" title="Before/After Depth Slider">
                    <BeforeAfter key={project.slug} screenshots={screenshots} />
                </DepthPanel>
            )}
            {lesson && (
                <DepthPanel id="project-interactive-lesson" number={lesson.number} title={lesson.title}>
                    <CaseLesson key={project.slug} slug={project.slug} />
                </DepthPanel>
            )}
            <DepthPanel id="system-state-explorer" number="10" title="3D System State Explorer">
                <SystemStates />
            </DepthPanel>

            {/* RELATED PROJECTS */}

            {relatedProjects.length > 0 && (

                <section className="portfolio-section related-projects-section">

                    <div className="portfolio-container">

                        <div className="case-study-related-heading">

                            <h2>

                                Related{' '}

                                <span className="portfolio-gradient-text">

                                    Projects

                                </span>

                            </h2>

                            <p>
                                Explore more of my software
                                development work.
                            </p>

                        </div>

                        <div className="case-study-related-grid">

                            {relatedProjects.map((item) => (

                                <ProjectCard
                                    key={item.id}
                                    project={item}
                                />

                            ))}

                        </div>

                    </div>

                </section>

            )}

        </>
    );
}