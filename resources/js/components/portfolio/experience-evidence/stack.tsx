import { Link } from '@inertiajs/react';
import { ArrowUpRight, Check, Code2, FileText, Layers3, ListChecks } from 'lucide-react';
import { useId, type CSSProperties } from 'react';

import type { PortfolioExperience, PortfolioProject } from '@/types/portfolio';

import './stack.css';

function externalUrl(value: string | null) {
    if (!value) return null;
    try {
        const url = new URL(value);
        return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
            ? url.href : null;
    } catch {
        return null;
    }
}

function uniqueLines(items: string[]) {
    return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

function cardOrder(index: number): CSSProperties {
    return { '--evidence-order': Math.min(index, 5) } as CSSProperties;
}

export default function ExperienceEvidence({
    experience,
    projects,
}: {
    experience: PortfolioExperience;
    projects: PortfolioProject[];
}) {
    const heading = useId();
    const groups = [
        { title: 'Roles & Responsibilities', items: uniqueLines(experience.responsibilities), Icon: ListChecks },
        { title: 'Key Contributions', items: uniqueLines(experience.contributions), Icon: Check },
    ].filter(({ items }) => items.length > 0);
    const linkedProjects = projects.filter(({ slug, isPlaceholder }) =>
        !isPlaceholder && /^[a-z0-9-]+$/.test(slug),
    );
    if (!groups.length && !linkedProjects.length) return null;

    return (
        <section className="portfolio-experience-evidence" aria-labelledby={heading}>
            <header className="portfolio-experience-evidence__intro">
                <Layers3 size={18} aria-hidden="true" />
                <h4 id={heading}>Evidence stack</h4>
            </header>
            <ul className="portfolio-experience-evidence__grid" role="list">
                {groups.map(({ title, items, Icon }, index) => (
                    <li className="portfolio-experience-evidence__card" key={title} style={cardOrder(index)}>
                        <p className="portfolio-experience-evidence__label">
                            <Icon size={16} aria-hidden="true" />
                            Milestone
                        </p>
                        <h5>{title}</h5>
                        <ul className="portfolio-experience-evidence__facts">
                            {items.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </li>
                ))}
                {linkedProjects.map((project, index) => {
                    const demo = externalUrl(project.liveUrl);
                    const code = externalUrl(project.githubUrl);
                    return (
                        <li className="portfolio-experience-evidence__card" key={project.id}
                            style={cardOrder(groups.length + index)}>
                            <p className="portfolio-experience-evidence__label">
                                <Code2 size={16} aria-hidden="true" />
                                Related project
                            </p>
                            <h5>{project.title}</h5>
                            <div className="portfolio-experience-evidence__links">
                                <Link href={`/projects/${project.slug}`} aria-label={`Case study: ${project.title}`}>
                                    <FileText size={15} aria-hidden="true" />
                                    Case study
                                </Link>
                                {demo && <a href={demo} target="_blank" rel="noopener noreferrer"
                                    aria-label={`Live demo: ${project.title} (opens in a new tab)`}>
                                    Live demo <ArrowUpRight size={15} aria-hidden="true" />
                                </a>}
                                {code && <a href={code} target="_blank" rel="noopener noreferrer"
                                    aria-label={`Source code: ${project.title} (opens in a new tab)`}>
                                    Source code <ArrowUpRight size={15} aria-hidden="true" />
                                </a>}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
