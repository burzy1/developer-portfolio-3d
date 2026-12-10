import { Link } from '@inertiajs/react';
import { useId, useState } from 'react';

import usePortfolioEducation from '@/hooks/use-portfolio-education';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';
import usePortfolioTechnologies from '@/hooks/use-portfolio-technologies';

import type { PortfolioProject } from '@/types/portfolio';

const normalized = (name: string) => name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const publicProjects = (projects: PortfolioProject[]) => projects.filter(
    ({ isPlaceholder, slug }) => !isPlaceholder && /^[a-z0-9-]+$/.test(slug),
);

function CaseStudyLink({ project }: { project: PortfolioProject }) {
    return <Link href={`/projects/${project.slug}`}>{project.title} <span aria-hidden="true">↗</span></Link>;
}

export function SkillsToProjectsBridge() {
    const { projects } = usePortfolioProjects();
    const { technologies } = usePortfolioTechnologies();
    const skillId = useId();
    const compareId = useId();
    const [skill, setSkill] = useState('');
    const [compare, setCompare] = useState('');
    const unique = new Map<string, string>();
    technologies.forEach(({ name }) => {
        const key = normalized(name);
        if (key && !unique.has(key)) unique.set(key, name.trim());
    });
    const skills = [...unique.entries()].sort((a, b) => a[1].localeCompare(b[1]));
    const primary = unique.get(skill);
    const secondary = skill !== compare ? unique.get(compare) : undefined;
    const selected = new Set([primary && skill, secondary && compare].filter(Boolean));
    const realProjects = publicProjects(projects);
    const related = primary
        ? realProjects.filter(({ technologies: stack }) => {
            const projectTech = new Set(stack.map(({ name }) => normalized(name)));
            return [...selected].every((key) => key && projectTech.has(key));
        })
        : [];
    if (!skills.length) return <p className="n10-muted">No published technologies are available to match yet.</p>;
    return (
        <>
            <p>Choose one skill to find matching published projects, or choose two to see where they work together.</p>
            <div className="n10-grid">
                <div className="n10-card">
                    <label htmlFor={skillId}>Primary technology</label>{' '}
                    <select id={skillId} className="n10-button" value={primary ? skill : ''} onChange={(event) => {
                        const value = event.target.value;
                        setSkill(value);
                        if (value === compare || !value) setCompare('');
                    }}>
                        <option value="">Select a technology</option>
                        {skills.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                    </select>
                </div>
                <div className="n10-card">
                    <label htmlFor={compareId}>Second technology (optional)</label>{' '}
                    <select id={compareId} className="n10-button" value={secondary ? compare : ''}
                        disabled={!primary} onChange={(event) => setCompare(event.target.value)}>
                        <option value="">Any second technology</option>
                        {skills.filter(([key]) => key !== skill).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                    </select>
                </div>
            </div>
            <p className="n10-muted" role="status">
                {!primary
                    ? 'Choose a primary technology to find case studies.'
                    : `${related.length} published ${related.length === 1 ? 'project lists' : 'projects list'} ${primary}${secondary ? ` and ${secondary}` : ''}.`}
            </p>
            {related.length > 0 && (
                <ul className="n10-grid">
                    {related.map((project) => (
                        <li key={`${skill}:${compare}:${project.id}`} className="n10-card n10-depth">
                            <CaseStudyLink project={project} />
                            <p className="n10-muted">Recorded in this project's technology stack.</p>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

export function educationProjectSlugs(achievements: string[]) {
    return [...new Set(achievements.flatMap((entry) => {
        const slug = /^Project:\s+([a-z0-9]+(?:-[a-z0-9]+)*)$/i.exec(entry.trim())?.[1];
        return slug ? [slug.toLowerCase()] : [];
    }))];
}

export function EducationToWorkTimeline() {
    const { education } = usePortfolioEducation();
    const { projects } = usePortfolioProjects();
    const [selected, setSelected] = useState<number | null>(null);
    const stages = [...education].sort((a, b) =>
        (a.startYear ?? Number.POSITIVE_INFINITY) - (b.startYear ?? Number.POSITIVE_INFINITY)
        || (a.endYear ?? Number.POSITIVE_INFINITY) - (b.endYear ?? Number.POSITIVE_INFINITY)
        || a.id - b.id,
    );
    const current = stages.find(({ id }) => id === selected) ?? stages[0];
    if (!current) return <p className="n10-muted">No public education milestones are available yet.</p>;
    const slugs = educationProjectSlugs(current.achievements);
    const bySlug = new Map(publicProjects(projects).map((project) => [project.slug, project]));
    const evidence = slugs.flatMap((slug) => {
        const linked = bySlug.get(slug);
        return linked ? [linked] : [];
    });
    return (
        <>
            <p>Follow the published education milestones and open work explicitly linked to each one.</p>
            <div className="n10-tabs" role="group" aria-label="Education milestones">
                {stages.map((stage) => (
                    <button key={stage.id} type="button" className="n10-button" aria-pressed={stage.id === current.id}
                        onClick={() => setSelected(stage.id)}>
                        {stage.qualification}
                    </button>
                ))}
            </div>
            <div className="n10-grid">
                <article className="n10-card">
                    <h3>{current.qualification}</h3>
                    <p>{current.institution}</p>
                    {(current.startYear || current.endYear) && (
                        <p className="n10-muted">
                            {current.startYear}{current.startYear && current.endYear ? ' to ' : ''}{current.endYear}
                        </p>
                    )}
                    {current.fieldOfStudy && <p>{current.fieldOfStudy}</p>}
                    {current.coursework.length > 0 && (
                        <>
                            <h4>Published coursework</h4>
                            <ul>{current.coursework.map((course, index) => <li key={index}>{course}</li>)}</ul>
                        </>
                    )}
                </article>
                <article key={current.id} className="n10-card n10-depth">
                    <h3>Linked project evidence</h3>
                    <p className="n10-muted" role="status">
                        {evidence.length
                            ? `${evidence.length} published ${evidence.length === 1 ? 'project is' : 'projects are'} explicitly linked to ${current.qualification}.`
                            : 'No published work is explicitly linked to this milestone.'}
                    </p>
                    {evidence.length > 0 && <ul>{evidence.map((project) => (
                        <li key={project.id}><CaseStudyLink project={project} /></li>
                    ))}</ul>}
                </article>
            </div>
        </>
    );
}
