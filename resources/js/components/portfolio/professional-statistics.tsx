import { useEffect, useRef, useState } from 'react';
import {
    Layers,
    Code2,
    Award,
    GraduationCap,
    ChartNoAxesCombined,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getPortfolioStatistics } from '@/config/portfolio-statistics';
import type { ProfessionalStatistic } from '@/config/portfolio-statistics';
import usePortfolioTechnologies from '@/hooks/use-portfolio-technologies';
import usePortfolioEducation from '@/hooks/use-portfolio-education';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';
import usePortfolioCertifications from '@/hooks/use-portfolio-certifications';
import { useCounter } from '@/hooks/use-counter';

/* =========================================
   STATISTIC ICONS
========================================= */

const statisticIcons: Record<string, LucideIcon> = {
    projects: Layers,
    technologies: Code2,
    certifications: Award,
    education: GraduationCap,
};

interface StatisticCardProps {
    statistic: ProfessionalStatistic;
    visible: boolean;
}

function StatisticCard({ statistic, visible }: StatisticCardProps) {
    const count = useCounter(
        statistic.value,
        visible && statistic.verified,
    );

    const Icon = statisticIcons[statistic.icon] ?? ChartNoAxesCombined;

    return (
        <article className="statistic-card">
            <div className="statistic-icon" aria-hidden="true">
                <Icon size={28} />
            </div>
            <div className="statistic-number">
                <span className="sr-only">
                    {statistic.verified
                        ? `${statistic.value}${statistic.suffix ?? ''}`
                        : 'Not yet published'}
                </span>
                <span aria-hidden="true">
                    {statistic.verified
                        ? `${count}${statistic.suffix ?? ''}`
                        : '—'}
                </span>
            </div>
            <h3>{statistic.label}</h3>
            <p>{statistic.description}</p>
        </article>
    );
}

/* =========================================
   PROFESSIONAL STATISTICS SECTION
========================================= */

export default function ProfessionalStatistics() {
    const sectionRef = useRef<HTMLElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    const { technologyCount } = usePortfolioTechnologies();
    const { projectCount } = usePortfolioProjects();
    const { certificationCount } = usePortfolioCertifications();
    const { currentSemester } = usePortfolioEducation();

    const portfolioStatistics = getPortfolioStatistics(
        technologyCount,
        projectCount,
        certificationCount,
        currentSemester,
    );

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;

        if (typeof IntersectionObserver === 'undefined') {
            setIsVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 },
        );

        observer.observe(section);
        return () => observer.disconnect();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="professional-statistics"
            className="portfolio-section statistics-section"
            aria-labelledby="statistics-heading"
        >
            <div className="portfolio-container">
                <div className="statistics-heading">
                    <span className="statistics-eyebrow">
                        <ChartNoAxesCombined size={16} />
                        MY JOURNEY IN NUMBERS
                    </span>
                    <h2 id="statistics-heading">
                        Turning Learning into{' '}
                        <span className="portfolio-gradient-text">
                            Results
                        </span>
                    </h2>
                    <p>
                        Continuous growth through education,
                        practical software development,
                        professional learning and innovation.
                    </p>
                </div>
                <div className="statistics-grid">
                    {portfolioStatistics.map((statistic) => (
                        <StatisticCard
                            key={statistic.id}
                            statistic={statistic}
                            visible={isVisible}
                        />
                    ))}
                </div>
                <div className="statistics-bottom">
                    <span className="statistics-status-dot" />
                    Always learning. Always building.
                    Always improving.
                </div>
            </div>
        </section>
    );
}
