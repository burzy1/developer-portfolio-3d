import { usePage } from '@inertiajs/react';

import type {
    PortfolioProject,
} from '@/types/portfolio';

interface ProjectPageProps {
    [key: string]: unknown;

    portfolioProjects?: PortfolioProject[];
}

export default function usePortfolioProjects() {

    const { props } = usePage<ProjectPageProps>();
    const projects = props.portfolioProjects ?? [];
    const featuredProjects = projects.filter(
        (project) => project.featured,
    );

    const completedProjects = projects.filter(
        (project) => project.status === 'completed',
    );

    const activeProjects = projects.filter(
        (project) => project.status === 'in-development',
    );

    return {

        projects,
        featuredProjects,
        completedProjects,
        activeProjects,
        projectCount: projects.length,
        featuredCount: featuredProjects.length,
        completedCount: completedProjects.length,
        activeCount: activeProjects.length,
    };
}