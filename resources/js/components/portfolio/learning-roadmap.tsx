import usePortfolioContent from '@/hooks/use-portfolio-content';
import LearningPath from '@/components/portfolio/skills-resume-motion-batch/learning-path';
import {
    Route as RouteIcon,
    Monitor,
    Server,
    BrainCircuit,
    CloudUpload,
    CircleCheck,
    Clock,
    Target,
    BookOpen,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    LearningStatus,
} from '@/types/portfolio';

/* =========================================
   ROADMAP ICON MAPPING
========================================= */

const roadmapIcons: Record<string, LucideIcon> = {
    frontend: Monitor,

    backend: Server,

    ai: BrainCircuit,

    deployment: CloudUpload,
};

/* =========================================
   LEARNING STATUS
========================================= */

const statusConfig: Record<
    LearningStatus,
    {
        label: string;
        icon: LucideIcon;
    }
> = {
    completed: {
        label: 'Completed',
        icon: CircleCheck,
    },

    'in-progress': {
        label: 'Currently Learning',
        icon: Clock,
    },

    planned: {
        label: 'Future Goal',
        icon: Target,
    },
};

/* =========================================
   CONTINUOUS LEARNING ROADMAP
========================================= */

export default function LearningRoadmap() {
    const { learning: learningRoadmap } = usePortfolioContent();


    return (
        <section
            id="learning-roadmap"
            className="portfolio-section roadmap-section"
            aria-labelledby="roadmap-heading"
        >

            <div className="portfolio-container">

                {/* Section Heading */}

                <div className="skills-section-heading">

                    <span className="skills-eyebrow">

                        <RouteIcon size={16} />

                        CONTINUOUS LEARNING

                    </span>

                    <h2 id="roadmap-heading">

                        My Learning{' '}

                        <span className="portfolio-gradient-text">

                            Roadmap

                        </span>

                    </h2>

                    <p>

                        Continuously expanding my technical
                        knowledge and developing the skills
                        needed to build better software.

                    </p>

                </div>

                <LearningPath milestones={learningRoadmap} />

                {/* Roadmap Items */}

                <div className="roadmap-timeline">

                    {learningRoadmap.map((milestone) => {

                        const Icon =
                            roadmapIcons[milestone.icon] ??
                            BookOpen;

                        const StatusIcon =
                            statusConfig[milestone.status].icon;

                        return (

                            <article
                                key={milestone.id}
                                id={`learning-milestone-${milestone.id}`}
                                className="roadmap-item"
                            >

                                <div
                                    className="roadmap-marker"
                                    aria-hidden="true"
                                >

                                    {String(milestone.id)
                                        .padStart(2, '0')}

                                </div>

                                <div className="roadmap-card">

                                    <div className="roadmap-card-header">

                                        <div className="roadmap-icon">

                                            <Icon size={27} />

                                        </div>

                                        <span
                                            className={`roadmap-status roadmap-status-${milestone.status}`}
                                        >

                                            <StatusIcon size={14} />

                                            {
                                                statusConfig[
                                                    milestone.status
                                                ].label
                                            }

                                        </span>

                                    </div>

                                    <h3>

                                        {milestone.title}

                                    </h3>

                                    <p>

                                        {milestone.description}

                                    </p>

                                    <div className="roadmap-technologies">

                                        {milestone.technologies.map(
                                            (technology) => (

                                                <span
                                                    key={technology}
                                                    className="roadmap-technology"
                                                >

                                                    {technology}

                                                </span>

                                            ),
                                        )}

                                    </div>

                                </div>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>
    );
}