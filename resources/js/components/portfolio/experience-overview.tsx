import usePortfolioContent from '@/hooks/use-portfolio-content';
import {
    Layers,
    Code2,
    BriefcaseBusiness,
    Building2,
} from 'lucide-react';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

/* =========================================
   EXPERIENCE OVERVIEW
========================================= */

export default function ExperienceOverview() {
    const { experiences: portfolioExperience } = usePortfolioContent();


    const { projects: portfolioProjects } =
    usePortfolioProjects();

    const experiences = portfolioExperience.filter(
        (experience) => !experience.isPlaceholder,
    );

    const projectCount = portfolioProjects.filter(
        (project) => !project.isPlaceholder,
    ).length;

    const developmentCount = experiences.filter(
        (experience) =>
            experience.type === 'independent' ||
            experience.type === 'academic',
    ).length;

    const employmentCount = experiences.filter(
        (experience) =>
            experience.type === 'full-time' ||
            experience.type === 'part-time',
    ).length;

    const internshipCount = experiences.filter(
        (experience) =>
            experience.type === 'internship',
    ).length;

    const statistics = [
        {
            id: 1,
            title: 'Portfolio Projects',
            value: projectCount,
            description: 'Practical development projects',
            icon: Layers,
        },
        {
            id: 2,
            title: 'Development Areas',
            value: developmentCount,
            description: 'Independent and academic work',
            icon: Code2,
        },
        {
            id: 3,
            title: 'Professional Employment',
            value: employmentCount || '—',
            description: employmentCount
                ? 'Published employment records'
                : 'No records published yet',
            icon: BriefcaseBusiness,
        },
        {
            id: 4,
            title: 'Internships',
            value: internshipCount || '—',
            description: internshipCount
                ? 'Published internship records'
                : 'No records published yet',
            icon: Building2,
        },
    ];

    return (
        <section
            className="portfolio-section academics-section"
            aria-labelledby="experience-overview-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <BriefcaseBusiness size={16} />

                        EXPERIENCE OVERVIEW

                    </span>

                    <h2 id="experience-overview-heading">

                        My Development{' '}

                        <span className="portfolio-gradient-text">

                            Journey

                        </span>

                    </h2>

                    <p>

                        Building practical software development
                        experience through projects, academic work
                        and professional learning.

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

                                    <Icon size={27} />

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