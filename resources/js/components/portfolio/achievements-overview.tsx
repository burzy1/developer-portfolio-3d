import usePortfolioCertifications from '@/hooks/use-portfolio-certifications';
import usePortfolioContent from '@/hooks/use-portfolio-content';
import {
    Trophy,
    Layers,
    Award,
    Flag,
} from 'lucide-react';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

/* =========================================
   ACHIEVEMENTS OVERVIEW
========================================= */

export default function AchievementsOverview() {
    const { achievements: portfolioAchievements } = usePortfolioContent();


    const achievements = portfolioAchievements.filter(
        (achievement) => !achievement.isPlaceholder,
    );

    const { projects: portfolioProjects } =
    usePortfolioProjects();

    const projectCount = portfolioProjects.filter(
        (project) => !project.isPlaceholder,
    ).length;

    const { certificationCount } = usePortfolioCertifications();

    const milestoneCount = achievements.filter(
        (achievement) =>
            achievement.type === 'milestone',
    ).length;

    const awardCount = achievements.filter(
        (achievement) =>
            achievement.type === 'achievement' &&
            achievement.status === 'completed' &&
            (
                achievement.category === 'award' ||
                achievement.category === 'academic' ||
                achievement.category === 'competition'
            ),
    ).length;

    const statistics = [
        {
            id: 1,

            title: 'Portfolio Projects',

            value: projectCount,

            description: 'Practical software development',

            icon: Layers,
        },

        {
            id: 2,

            title: 'Learning Credentials',

            value: certificationCount,

            description: 'Continuous professional learning',

            icon: Award,
        },

        {
            id: 3,

            title: 'Development Milestones',

            value: milestoneCount,

            description: 'Completed and ongoing milestones',

            icon: Flag,
        },

        {
            id: 4,

            title: 'Awards & Distinctions',

            value: awardCount || '—',

            description: awardCount
                ? 'Published achievement records'
                : 'No award records published yet',

            icon: Trophy,
        },
    ];

    return (
        <section
            className="portfolio-section academics-section"
            aria-labelledby="achievements-overview-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <Trophy size={16} />

                        ACHIEVEMENTS OVERVIEW

                    </span>

                    <h2 id="achievements-overview-heading">

                        Progress &{' '}

                        <span className="portfolio-gradient-text">

                            Accomplishments

                        </span>

                    </h2>

                    <p>

                        An overview of my software development,
                        professional learning and technical
                        milestones.

                    </p>

                </div>

                <div className="academic-overview-grid">

                    {statistics.map((statistic) => {

                        const Icon = statistic.icon;

                        return (

                            <article
                                key={statistic.id}
                                className="academic-overview-card"
                            >

                                <div className="academic-overview-icon">

                                    <Icon
                                        size={27}
                                        aria-hidden="true"
                                    />

                                </div>

                                <strong>

                                    {statistic.value}

                                </strong>

                                <h3>

                                    {statistic.title}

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