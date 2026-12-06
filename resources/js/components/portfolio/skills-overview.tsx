import {
    Layers,
    Code2,
    Boxes,
    Database,
    Wrench,
    BrainCircuit,
} from 'lucide-react';

import usePortfolioTechnologies from
    '@/hooks/use-portfolio-technologies';

/* =========================================
   TECHNICAL SKILLS OVERVIEW
========================================= */

export default function SkillsOverview() {

    const {
    technologies: portfolioTechnologies,
} = usePortfolioTechnologies();

    const statistics = [
        {
            id: 1,

            label: 'Total Technologies',

            value: portfolioTechnologies.length,

            icon: Layers,

            description: 'Across development categories',
        },

        {
            id: 2,

            label: 'Programming & Web Languages',

            value: portfolioTechnologies.filter(
                (technology) =>
                    technology.category === 'languages',
            ).length,

            icon: Code2,

            description: 'Core development foundations',
        },

        {
            id: 3,

            label: 'Frameworks & Libraries',

            value: portfolioTechnologies.filter(
                (technology) =>
                    technology.category === 'frameworks',
            ).length,

            icon: Boxes,

            description: 'Modern application development',
        },

        {
            id: 4,

            label: 'Database Technologies',

            value: portfolioTechnologies.filter(
                (technology) =>
                    technology.category === 'databases',
            ).length,

            icon: Database,

            description: 'Structured data management',
        },

        {
            id: 5,

            label: 'Development Tools',

            value: portfolioTechnologies.filter(
                (technology) =>
                    technology.category === 'tools',
            ).length,

            icon: Wrench,

            description: 'Development workflows',
        },

        {
            id: 6,

            label: 'AI Technologies',

            value: portfolioTechnologies.filter(
                (technology) =>
                    technology.category === 'ai',
            ).length,

            icon: BrainCircuit,

            description: 'Intelligent applications',
        },
    ];

    return (
        <section
            className="portfolio-section skills-overview-section"
            aria-labelledby="skills-overview-heading"
        >

            <div className="portfolio-container">

                <div className="skills-section-heading">

                    <span className="skills-eyebrow">

                        <Layers size={16} />

                        TECHNICAL OVERVIEW

                    </span>

                    <h2 id="skills-overview-heading">

                        My Technical{' '}

                        <span className="portfolio-gradient-text">
                            Landscape
                        </span>

                    </h2>

                    <p>

                        An overview of the technologies I use
                        and explore throughout my software
                        development journey.

                    </p>

                </div>

                <div className="skills-overview-grid">

                    {statistics.map((statistic) => {

                        const Icon = statistic.icon;

                        return (

                            <article
                                key={statistic.id}
                                className="skills-overview-card"
                            >

                                <div className="skills-overview-icon">

                                    <Icon
                                        size={25}
                                        aria-hidden="true"
                                    />

                                </div>

                                <strong className="skills-overview-value">

                                    {statistic.value}

                                </strong>

                                <h3>

                                    {statistic.label}

                                </h3>

                                <p>

                                    {statistic.description}

                                </p>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>
    );
}