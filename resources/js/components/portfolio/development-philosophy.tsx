import usePortfolioContent from '@/hooks/use-portfolio-content';
import {
    Code2,
    ShieldCheck,
    Layers3,
    BookOpen,
    Users,
    BrainCircuit,
    Lightbulb,
} from 'lucide-react';

import type {
    LucideIcon,
} from 'lucide-react';

/* =========================================
   PHILOSOPHY ICONS
========================================= */

const philosophyIcons: Record<string, LucideIcon> = {
    code: Code2,

    security: ShieldCheck,

    architecture: Layers3,

    learning: BookOpen,

    users: Users,

    innovation: BrainCircuit,
};

/* =========================================
   DEVELOPMENT PHILOSOPHY SECTION
========================================= */

export default function DevelopmentPhilosophy() {
    const { philosophy: portfolioPhilosophy } = usePortfolioContent();


    return (
        <section
            id="development-philosophy"
            className="portfolio-section philosophy-section"
            aria-labelledby="philosophy-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="philosophy-heading">

                    <span className="philosophy-eyebrow">

                        <Lightbulb size={16} />

                        HOW I APPROACH DEVELOPMENT

                    </span>

                    <h2 id="philosophy-heading">

                        My Development{' '}

                        <span className="portfolio-gradient-text">

                            Philosophy

                        </span>

                    </h2>

                    <p>

                        The principles that guide my approach
                        to learning, designing and developing
                        modern software applications.

                    </p>

                </div>

                {/* Philosophy Cards */}

                <div className="philosophy-grid">

                    {portfolioPhilosophy.map((principle) => {

                        const Icon =
                            philosophyIcons[principle.icon] ??
                            Lightbulb;

                        return (

                            <article
                                key={principle.id}
                                className="philosophy-card"
                            >

                                <div className="philosophy-card-top">

                                    <div className="philosophy-icon">

                                        <Icon size={28} />

                                    </div>

                                    <span className="philosophy-number">

                                        {String(principle.id).padStart(
                                            2,
                                            '0',
                                        )}

                                    </span>

                                </div>

                                <h3>

                                    {principle.title}

                                </h3>

                                <p>

                                    {principle.description}

                                </p>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>
    );
}