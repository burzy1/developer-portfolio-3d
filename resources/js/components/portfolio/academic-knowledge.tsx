import {
    Code2,
    Database,
    Layers3,
    BrainCircuit,
    Cpu,
    Smartphone,
    BookOpen,
} from 'lucide-react';

import type {
    LucideIcon,
} from 'lucide-react';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';

/* =========================================
   ACADEMIC KNOWLEDGE ICONS
========================================= */

const knowledgeIcons: Record<string, LucideIcon> = {
    programming: Code2,

    database: Database,

    architecture: Layers3,

    ai: BrainCircuit,

    systems: Cpu,

    applications: Smartphone,
};

/* =========================================
   ACADEMIC KNOWLEDGE SECTION
========================================= */

export default function AcademicKnowledge() {

    const {
    knowledgeAreas: academicKnowledgeAreas,
} = usePortfolioEducation();

    return (
        <section
            id="academic-knowledge"
            className="portfolio-section academics-section"
            aria-labelledby="academic-knowledge-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <BookOpen size={16} />

                        ACADEMIC KNOWLEDGE

                    </span>

                    <h2 id="academic-knowledge-heading">

                        Areas of{' '}

                        <span className="portfolio-gradient-text">

                            Study

                        </span>

                    </h2>

                    <p>

                        Exploring the core computing and
                        software engineering disciplines
                        that support my development journey.

                    </p>

                </div>

                <div className="academic-knowledge-grid">

                    {academicKnowledgeAreas.map((area) => {

                        const Icon =
                            knowledgeIcons[area.icon] ??
                            BookOpen;

                        return (

                            <article
                                key={area.id}
                                className="academic-knowledge-card"
                            >

                                <div className="academic-knowledge-icon">

                                    <Icon
                                        size={28}
                                        aria-hidden="true"
                                    />

                                </div>

                                <h3>

                                    {area.title}

                                </h3>

                                <p>

                                    {area.description}

                                </p>

                                <div className="academic-subjects">

                                    {area.subjects.map((subject) => (

                                        <span key={subject}>

                                            {subject}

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