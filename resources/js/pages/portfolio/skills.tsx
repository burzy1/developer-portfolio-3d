import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import SkillsOverview from
    '@/components/portfolio/skills-overview';

import TechnologyStack from
    '@/components/portfolio/technology-stack';

import TechnicalCompetencies from
    '@/components/portfolio/technical-competencies';

import LearningRoadmap from
    '@/components/portfolio/learning-roadmap';

import usePortfolioTechnologies from
    '@/hooks/use-portfolio-technologies';

/* =========================================
   PROFESSIONAL SKILLS PAGE
========================================= */

export default function Skills() {
    const {
    technologies: portfolioTechnologies,
} = usePortfolioTechnologies();

    return (
        <>

            {/* SEO Information */}

            <Head title="Skills & Technologies">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's technical skills, programming languages, development frameworks, software engineering competencies and continuous learning roadmap."
                />

            </Head>

            {/* Page Header */}

            <PageHeader

                title="Skills &"

                highlightedTitle="Technologies"

                eyebrow="MY TECHNICAL EXPERTISE"

                description="Explore the technologies, engineering principles and development practices that shape my journey as a software engineering student and developer."

                breadcrumbs={[
                    {
                        label: 'Skills & Technologies',
                    },
                ]}

            />

            {/* Technical Overview */}

            <SkillsOverview />

            {/* Existing Technology Stack */}

            <TechnologyStack />

            {/* Software Engineering Competencies */}

            <TechnicalCompetencies />

            {/* Continuous Learning Roadmap */}

            <LearningRoadmap />

        </>
    );
}