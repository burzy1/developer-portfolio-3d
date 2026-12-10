import { Head } from '@inertiajs/react';
import PageHeader from '@/components/portfolio/page-header';
import ProjectExplorer from '@/components/portfolio/project-explorer';
import { DepthPanel } from '@/components/portfolio/next-3d/panel';
import { CompareDock } from '@/components/portfolio/next-3d/project-tools';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';

export default function Projects() {
    const { projects } = usePortfolioProjects();
    return (
        <>
            <Head title="Projects">
                <meta name="description" content="Explore Burhan Ahmad's software development projects, including full-stack web applications, C++ management systems, Python services and JavaScript applications." />
            </Head>
            <PageHeader title="Projects &" highlightedTitle="Applications"
                eyebrow="MY SOFTWARE DEVELOPMENT WORK"
                description="Explore my software engineering projects, practical applications, academic work and continuous development journey."
                breadcrumbs={[{ label: 'Projects' }]}
            />
            <DepthPanel id="project-comparison" number="01" title="3D Compare Dock">
                {projects.filter((project) => !project.isPlaceholder).length >= 2 ? <CompareDock projects={projects} />
                    : <p className="n10-muted">Publish at least two projects to compare them here.</p>}
            </DepthPanel>
            <ProjectExplorer />
        </>
    );
}
