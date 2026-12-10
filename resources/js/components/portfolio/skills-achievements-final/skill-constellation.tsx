import { useId } from 'react';

import type { DynamicTechnology, PortfolioProject } from '@/types/portfolio';
import './skill-constellation.css';

type Props = {
    technologies: DynamicTechnology[];
    selection: string;
    related: PortfolioProject[];
    choose: (slug: string) => void;
};

const preferred = ['laravel', 'react', 'typescript'];

export default function SkillConstellation({ technologies, selection, related, choose }: Props) {
    const label = useId();
    const technology = technologies.find(({ slug }) => slug === selection);
    const ordered = [
        ...technologies.filter(({ name }) => preferred.includes(name.toLowerCase().trim())),
        ...technologies.filter(({ name }) => !preferred.includes(name.toLowerCase().trim())),
    ];
    const quickChoices = ordered.slice(0, 5);
    if (technology && !quickChoices.some(({ slug }) => slug === selection)) quickChoices.push(technology);
    const plotted = related.slice(0, 5);
    const points = plotted.map((project, i) => ({
        project,
        x: 112 + 252 * ((i + 1) / (plotted.length + 1)),
        y: i % 2 === 0 ? 31 : 113,
    }));

    return (
        <div id="skill-constellation" className="portfolio-skill-constellation">
            <h3 id={label}>Skill Constellation</h3>
            <p>Pick a technology node to trace its published project connections.</p>
            <div role="group" aria-labelledby={label} className="portfolio-skill-constellation__choices">
                {quickChoices.map((item) => (
                    <button key={item.id} type="button" aria-pressed={selection === item.slug}
                        onClick={() => choose(item.slug)}>
                        <span aria-hidden="true" /> {item.name}
                    </button>
                ))}
            </div>
            {technology && (
                <div className="portfolio-skill-constellation__board">
                    <svg viewBox="0 0 460 144" className="portfolio-skill-constellation__art"
                        aria-hidden="true" focusable="false">
                        <path d="M22 72h416M230 12v120" className="portfolio-skill-constellation__guides" />
                        <g key={technology.slug}>
                            {points.map(({ project, x, y }) => (
                                <path key={project.id} pathLength={100}
                                    d={`M58 72 C96 72, ${x - 50} ${y}, ${x} ${y}`}
                                    className="portfolio-skill-constellation__edge" />
                            ))}
                        </g>
                        <circle cx={58} cy={72} r={24} className="portfolio-skill-constellation__ring" />
                        <circle cx={58} cy={72} r={12} className="portfolio-skill-constellation__hub" />
                        {points.map(({ project, x, y }, index) => (
                            <g key={project.id}>
                                <circle cx={x} cy={y} r={11} className="portfolio-skill-constellation__star" />
                                <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
                                    className="portfolio-skill-constellation__number">{index + 1}</text>
                            </g>
                        ))}
                    </svg>
                    <p>{technology.name} · {related.length} {related.length === 1 ? 'published connection' : 'published connections'}{related.length > plotted.length ? ` (first ${plotted.length} shown in the diagram)` : ''}</p>
                </div>
            )}
        </div>
    );
}
