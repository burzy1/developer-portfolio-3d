import { Link } from '@inertiajs/react';
import { useState } from 'react';

import type { PortfolioProject, ProjectScreenshot } from '@/types/portfolio';

const readable = (value: string) => value.replace(/-/g, ' ').replace(/^./, (letter) => letter.toUpperCase());

export function CompareDock({ projects }: { projects: PortfolioProject[] }) {
    const candidates = projects.filter((project) => !project.isPlaceholder);
    const [leftSlug, setLeft] = useState('');
    const [rightSlug, setRight] = useState('');
    if (candidates.length < 2) return null;
    const left = candidates.find(({ slug }) => slug === leftSlug) ?? candidates[0];
    const right = candidates.find(({ slug }) => slug === rightSlug && slug !== left.slug)
        ?? candidates.find(({ slug }) => slug !== left.slug);
    if (!right) return null;
    const columns = [{ label: 'First project', project: left, other: right, set: setLeft },
        { label: 'Second project', project: right, other: left, set: setRight }];

    return (
        <section id="project-compare-dock" className="n10-card" aria-labelledby="project-compare-heading">
            <h2 id="project-compare-heading">Project Compare Dock</h2>
            <p className="n10-muted">Choose two projects to compare their status, category, and technology.</p>
            <div className="n10-grid">
                {columns.map(({ label, project, other, set }) => (
                    <div key={label}>
                        <label>
                            {label}{' '}
                            <select className="n10-button" value={project.slug}
                                onChange={(event) => set(event.target.value)}>
                                {candidates.map(({ slug, title }) => (
                                    <option disabled={slug === other.slug} value={slug} key={slug}>{title}</option>
                                ))}
                            </select>
                        </label>
                        <article key={project.slug} className="n10-card n10-depth" aria-label={`${label} details`}>
                            <h3>{project.title}</h3>
                            {project.image && <img
                                src={project.image} alt={`${project.title} project cover`}
                                loading="lazy" decoding="async"
                                style={{ width: '100%', height: '9rem', objectFit: 'contain' }}
                            />}
                            <dl>
                                <dt>Status</dt><dd>{readable(project.status)}</dd>
                                <dt>Category</dt><dd>{readable(project.category)}</dd>
                                <dt>Technologies</dt><dd>{project.technologies.map(({ name }) => name).join(', ') || 'Not listed'}</dd>
                            </dl>
                            <p>{project.description}</p>
                            <Link className="n10-button" href={`/projects/${project.slug}`}>
                                View case study<span className="sr-only">: {project.title}</span>
                            </Link>
                        </article>
                    </div>
                ))}
            </div>
        </section>
    );
}

type Pair = { title: string; before: ProjectScreenshot; after: ProjectScreenshot };
type PendingPair = { title: string; before: ProjectScreenshot[]; after: ProjectScreenshot[] };

export function screenshotPairs(screenshots: ProjectScreenshot[]): Pair[] {
    const buckets = new Map<string, PendingPair>();
    for (const screenshot of screenshots) {
        const match = /^(Before|After)\s*:\s*(\S.*)$/i.exec((screenshot.caption ?? '').trim());
        if (!match || !screenshot.image) continue;
        const title = match[2].replace(/\s+/g, ' ');
        const key = title.toLowerCase();
        const half = match[1].toLowerCase() === 'before' ? 'before' : 'after';
        const bucket = buckets.get(key) ?? { title, before: [], after: [] };
        bucket[half].push(screenshot);
        buckets.set(key, bucket);
    }
    const pairs: Pair[] = [];
    for (const { title, before, after } of buckets.values()) {
        for (const candidate of before) {
            const match = after.find((screenshot) => screenshot.image !== candidate.image);
            if (!match) continue;
            pairs.push({ title, before: candidate, after: match });
            break;
        }
    }
    return pairs;
}

export function BeforeAfter({ screenshots }: { screenshots: ProjectScreenshot[] }) {
    const [label, setLabel] = useState('');
    const [reveal, setReveal] = useState(50);
    const pairs = screenshotPairs(screenshots);
    const pair = pairs.find(({ title }) => label === title) ?? pairs[0];
    if (!pair) return null;
    return (
        <section id="project-before-after" className="case-study-section n10-card"
            aria-labelledby="project-before-after-heading">
            <h2 id="project-before-after-heading">Before and After</h2>
            <p className="n10-muted">Move the slider to compare the two published screenshots.</p>
            {pairs.length > 1
                ? <label>
                    Screenshot pair{' '}
                    <select className="n10-button" value={pair.title}
                        onChange={(event) => { setLabel(event.target.value); setReveal(50); }}>
                        {pairs.map(({ title }) => <option key={title}>{title}</option>)}
                    </select>
                </label>
                : <h3>{pair.title}</h3>}
            <figure className="n10-depth" style={{ margin: '0.85rem 0' }}>
                <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '0.75rem',
                    aspectRatio: '16 / 9', background: 'var(--portfolio-surface-hover)' }}>
                    {[pair.before, pair.after].map((screenshot, index) => (
                        <img key={index} src={screenshot.image} alt={`${index ? 'After' : 'Before'}: ${pair.title}`}
                            loading="lazy" draggable={false}
                            style={{ width: '100%', height: '100%', objectFit: 'contain',
                                position: 'absolute', inset: 0,
                                background: 'var(--portfolio-surface-hover)',
                                clipPath: index ? `inset(0 ${100-reveal}% 0 0)` : undefined }}
                        />
                    ))}
                    {reveal > 0 && reveal < 100 && <span aria-hidden="true"
                        style={{ position: 'absolute', left: `${reveal}%`, top: 0, bottom: 0,
                            width: '2px', background: 'var(--portfolio-primary)' }} />}
                </div>
                <figcaption>{pair.title}</figcaption>
            </figure>
            <label style={{display: 'grid', gap: '0.35rem'}}>
                <span>Reveal after</span>
                <input type="range" value={reveal} min={0} max={100}
                    aria-valuetext={`${reveal}% after image`}
                    onChange={(event) => setReveal(event.target.valueAsNumber)} />
            </label>
            <div className="n10-tabs">
                <button className="n10-button" type="button" onClick={() => setReveal(0)}>Show before</button>
                <button className="n10-button" type="button" onClick={() => setReveal(50)}>Split view</button>
                <button className="n10-button" type="button" onClick={() => setReveal(100)}>Show after</button>
            </div>
        </section>
    );
}
