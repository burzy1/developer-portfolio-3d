import usePortfolioContent from '@/hooks/use-portfolio-content';
import ServiceBlueprint from '@/components/portfolio/service-blueprint/blueprint';
import {
    MessagesSquare,
    Layers3,
    Palette,
    Code2,
    ShieldCheck,
    Rocket,
    Workflow,
    ArrowDown,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

/* =========================================
   DEVELOPMENT PROCESS ICONS
========================================= */

const processIcons: Record<string, LucideIcon> = {
    discovery: MessagesSquare,
    architecture: Layers3,
    design: Palette,
    development: Code2,
    testing: ShieldCheck,
    deployment: Rocket,
};

/* =========================================
   DEVELOPMENT PROCESS
========================================= */

export default function DevelopmentProcess() {
    const { developmentProcess } = usePortfolioContent();


    return (
        <section
            id="development-process"
            className="portfolio-section services-section"
            aria-labelledby="development-process-heading"
        >

            <div className="portfolio-container">

                {/* SECTION HEADING */}

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <Workflow size={16} />

                        HOW I APPROACH PROJECTS

                    </span>

                    <h2 id="development-process-heading">

                        My Development{' '}

                        <span className="portfolio-gradient-text">

                            Process

                        </span>

                    </h2>

                    <p>

                        A structured software engineering
                        approach, from understanding
                        requirements to developing and
                        evaluating software solutions.

                    </p>

                </div>

                <ServiceBlueprint steps={developmentProcess} />

                {developmentProcess.length > 0 && (
                    <details className="portfolio-service-blueprint-full">
                        <summary>Read all stages</summary>
                        <div className="development-process-list">

                            {developmentProcess.map(
                                (step, index) => {

                                    const Icon =
                                        processIcons[step.icon] ??
                                        Workflow;

                                    return (

                                        <div key={step.id}>

                                            <article className="development-process-card">

                                                <div className="development-process-number">

                                                    {String(index + 1)
                                                        .padStart(2, '0')}

                                                </div>

                                                <div className="development-process-icon">

                                                    <Icon size={30} />

                                                </div>

                                                <div className="development-process-content">

                                                    <h3>{step.title}</h3>

                                                    <p>{step.description}</p>

                                                    <div className="service-technologies">

                                                        {step.activities.map(
                                                            (activity) => (

                                                                <span key={activity}>

                                                                    {activity}

                                                                </span>

                                                            ),
                                                        )}

                                                    </div>

                                                </div>

                                            </article>

                                            {index <
                                                developmentProcess.length - 1 && (

                                                <div className="development-process-arrow">

                                                    <ArrowDown
                                                        size={23}
                                                        aria-hidden="true"
                                                    />

                                                </div>

                                            )}

                                        </div>

                                    );
                                },
                            )}

                        </div>
                    </details>
                )}

            </div>

        </section>
    );
}