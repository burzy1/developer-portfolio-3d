import { Link } from '@inertiajs/react';
import { useId, useState } from 'react';

import SkillConstellation from '@/components/portfolio/skills-achievements-final/skill-constellation';

import type { DynamicTechnology, PortfolioProject } from '@/types/portfolio';

import { immersiveAllowed } from './motion';
import './skills-motion.css';

const normalize = (name: string) => name.trim().normalize('NFKC').toLowerCase();

interface Props {
    projects: PortfolioProject[];
    technologies: DynamicTechnology[];
}

export default function SkillsEvidence({ projects, technologies }: Props) {
    const titleId = useId();
    const selectionId = useId();
    const [{selection, animate}, setSelection] = useState({selection: '', animate: false});
    const technology = technologies.find(({ slug }) => slug === selection);
    const key = technology ? normalize(technology.name) : '';
    const related = key
        ? projects.filter((project) =>
            !project.isPlaceholder
            && /^[a-z0-9-]+$/.test(project.slug)
            && project.technologies.some(({ name }) => normalize(name) === key),
        )
        : [];

    if (!technologies.length) return null;

    return (
        <section className="portfolio-section osm-evidence" aria-labelledby={titleId}>
            <div className="portfolio-container">
                <div className="osm-evidence-shell">
                    <div className="osm-evidence-intro">
                        <span className="om-kicker">FROM SKILL TO SOFTWARE</span>
                        <h2 id={titleId}>See where I use each skill</h2>
                        <p>Pick a technology to find published case studies that list it.</p>
                        <label htmlFor={selectionId}>Choose a technology</label>
                        <select id={selectionId} value={selection} onChange={(event) => setSelection({selection: event.target.value, animate: immersiveAllowed()})}>
                            <option value="">Select a technology</option>
                            {technologies.map(({ id, slug, name }) => <option key={id} value={slug}>{name}</option>)}
                        </select>
                    </div>
                    <div className="osm-evidence-results">
                        <SkillConstellation technologies={technologies} selection={selection} related={related}
                            choose={(slug) => setSelection({selection: slug, animate: immersiveAllowed()})} />
                        <p role="status" aria-live="polite">
                            {!technology ? 'Select a technology to see its project evidence.' : related.length
                                ? `${related.length} published ${related.length === 1 ? 'case study uses' : 'case studies use'} ${technology.name}.`
                                : `No published case studies currently list ${technology.name}.`}
                        </p>
                        {related.length > 0 && (
                            <ul key={key} className="osm-evidence-list" data-animate={animate} aria-label={`${technology?.name} case studies`}>
                                {related.map((project, index) => (
                                    <li key={project.id}>
                                        {index < 5 && <span className="portfolio-skill-constellation__badge" aria-hidden="true">{index + 1}</span>}
                                        <Link href={`/projects/${project.slug}`}>{project.title}<span aria-hidden="true">↗</span></Link>
                                        <p>{project.description}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
