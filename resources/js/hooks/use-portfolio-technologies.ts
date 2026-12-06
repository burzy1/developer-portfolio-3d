import { usePage } from '@inertiajs/react';

import type {
    DynamicTechnology,
    DynamicTechnologyCategory,
} from '@/types/portfolio';

interface TechnologyPageProps {
    [key: string]: unknown;

    portfolioTechnologies?: DynamicTechnology[];
    portfolioTechnologyCategories?:
        DynamicTechnologyCategory[];
}

export default function usePortfolioTechnologies() {

    const { props } =
        usePage<TechnologyPageProps>();

    const technologies =
        props.portfolioTechnologies ?? [];

    const categories =
        props.portfolioTechnologyCategories ?? [];

    const featuredTechnologies =
        technologies.filter(
            (technology) => technology.featured,
        );

    const learningTechnologies =
        technologies.filter(
            (technology) =>
                technology.status === 'learning',
        );

    const practicingTechnologies =
        technologies.filter(
            (technology) =>
                technology.status === 'practicing',
        );

    return {

        technologies,
        categories,
        featuredTechnologies,
        learningTechnologies,
        practicingTechnologies,
        technologyCount: technologies.length,
        learningCount: learningTechnologies.length,
        practicingCount: practicingTechnologies.length,
        isDynamic:
            Array.isArray(props.portfolioTechnologies),

    };
}