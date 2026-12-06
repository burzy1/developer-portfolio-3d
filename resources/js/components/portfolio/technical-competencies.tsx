import usePortfolioContent from '@/hooks/use-portfolio-content';
import {
    Layers3,
    Monitor,
    Server,
    Database,
    ShieldCheck,
    Bug,
    BrainCircuit,
    Wrench,
    Code2,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

/* =========================================
   COMPETENCY ICON MAPPING
========================================= */

const competencyIcons: Record<string, LucideIcon> = {
    architecture: Layers3,

    frontend: Monitor,

    backend: Server,

    database: Database,

    security: ShieldCheck,

    testing: Bug,

    ai: BrainCircuit,

    tools: Wrench,
};

/* =========================================
   TECHNICAL COMPETENCIES
========================================= */

export default function TechnicalCompetencies() {
    const { competencies: technicalCompetencies } = usePortfolioContent();


    return (
        <section
            id="technical-competencies"
            className="portfolio-section competencies-section"
            aria-labelledby="competencies-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="skills-section-heading">

                    <span className="skills-eyebrow">

                        <Code2 size={16} />

                        SOFTWARE ENGINEERING COMPETENCIES

                    </span>

                    <h2 id="competencies-heading">

                        Beyond{' '}

                        <span className="portfolio-gradient-text">

                            Technologies

                        </span>

                    </h2>

                    <p>

                        Exploring the engineering principles,
                        development practices and technical
                        concepts behind modern software systems.

                    </p>

                </div>

                {/* Competency Cards */}

                <div className="competencies-grid">

                    {technicalCompetencies.map((competency) => {

                        const Icon =
                            competencyIcons[competency.icon] ??
                            Code2;

                        return (

                            <article
                                key={competency.id}
                                className="competency-card"
                            >

                                <div className="competency-card-header">

                                    <div className="competency-icon">

                                        <Icon
                                            size={28}
                                            aria-hidden="true"
                                        />

                                    </div>

                                    <span className="competency-number">

                                        {String(competency.id)
                                            .padStart(2, '0')}

                                    </span>

                                </div>

                                <h3>

                                    {competency.title}

                                </h3>

                                <p>

                                    {competency.description}

                                </p>

                                <div className="competency-skills">

                                    {competency.skills.map((skill) => (

                                        <span
                                            key={skill}
                                            className="competency-skill"
                                        >

                                            {skill}

                                        </span>

                                    ))}

                                </div>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>
    );
}