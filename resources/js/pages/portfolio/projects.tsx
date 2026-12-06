import { Head } from '@inertiajs/react';
import PageHeader from '@/components/portfolio/page-header';
import ProjectExplorer from '@/components/portfolio/project-explorer';

export default function Projects() {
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
            <ProjectExplorer />
        </>
    );
}
