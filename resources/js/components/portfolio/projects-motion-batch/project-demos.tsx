import { useEffect, useId, useState, type CSSProperties } from 'react';

import type { PortfolioProject, ProjectScreenshot } from '@/types/portfolio';

import './project-demos.css';

const quizoraSlugs = new Set(['advanced-javascript-quiz-app','quizora-ai','quizora','quizora-ai-intelligent-learning-assessment']);
const stayvoraSlugs = new Set(['hotel-room-management-system','stayvora','stayvora-hotel-management-system']);
const annotation = /\s*\[hotspot:\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\]\s*$/i;
const phaseTitles = ['Sample answers','Validate input','Calculate sample score','Display result'];

export function supportsHotspotTour(slug: string) {
    return stayvoraSlugs.has(slug);
}

export function readHotspot(caption: string) {
    const marker = annotation.exec(caption);
    const label = caption.replace(annotation, '').trim();
    if (!marker || !label) return { label, point: null };
    const x = Number(marker[1]);
    const y = Number(marker[2]);
    return { label, point: x <= 100 && y <= 100 ? {x,y} : null };
}

export function ProjectHotspotTour({
    project,
    screenshots,
}: {
    project: PortfolioProject;
    screenshots: ProjectScreenshot[];
}) {
    const id = useId();
    const [selected, setSelected] = useState(0);
    const [zoom, setZoom] = useState(false);
    const [broken, setBroken] = useState<string | null>(null);
    if (!supportsHotspotTour(project.slug)) return null;
    const gallery = screenshots.length ? screenshots : project.image
        ? [{id:0, image:project.image, caption:'Project cover'}] : [];
    const activeIndex = Math.min(selected, gallery.length - 1);
    const item = gallery[activeIndex];
    if (!item) return null;
    const { label, point } = readHotspot(item.caption);
    const canZoom = broken !== item.image;
    const x = point?.x ?? 50;
    const y = point?.y ?? 50;
    const zoomed = zoom && canZoom;
    return (
        <div id="screenshot-hotspot-tour" className="project-motion-demo" role="region" aria-labelledby={id}>
            <h3 id={id}>Interactive screenshot tour</h3>
            <p>{point ? 'Choose the marker or the button below to inspect the annotated area.' : 'Choose a published image and zoom in to inspect it.'}</p>
            {gallery.length > 1 && <label className="project-motion-demo__picker">
                <span>Screenshot</span>
                <select value={activeIndex} onChange={(event) => {
                    setSelected(Number(event.target.value)); setZoom(false); setBroken(null);
                }}>
                    {gallery.map((photo, i) => <option key={photo.id} value={i}>
                        {i + 1}. {readHotspot(photo.caption).label || 'Screenshot'}
                    </option>)}
                </select>
            </label>}
            <figure className="project-motion-demo__figure">
                {canZoom ? <div className="project-motion-demo__photo">
                    <img key={item.image} src={item.image} alt={label || 'Application screenshot'} 
                        loading="lazy" decoding="async"
                        style={{ transformOrigin: `${x}% ${y}%` }}
                        data-zoom={zoomed} onError={() => setBroken(item.image)} />
                    {point && <button className="project-motion-demo__marker"
                        type="button" style={{'--hotspot-x': `${x}%`, '--hotspot-y': `${y}%`} as CSSProperties}
                        aria-label={zoomed ? 'Close marker 1 zoom' : 'Zoom to marker 1'}
                        aria-pressed={zoomed}
                        onClick={() => setZoom((previous) => !previous)}>1</button>}
                </div> : <p role="status">This screenshot is unavailable.</p>}
                {label && <figcaption>{point && <strong>Marker 1 · </strong>}{label}</figcaption>}
            </figure>
            {canZoom && <button className="project-motion-demo__button" type="button" aria-pressed={zoomed}
                onClick={() => setZoom((previous) => !previous)}>
                {zoomed ? 'Reset zoom' : point ? 'Inspect marker 1' : 'Zoom in'}
            </button>}
        </div>
    );
}

export function QuizoraDataPulse({ project }: { project: PortfolioProject }) {
    const id = useId();
    const [sample, setSample] = useState('mixed');
    const [stage, setStage] = useState(-1);
    useEffect(() => {
        if (stage < 0 || stage >= phaseTitles.length - 1) return;
        const timer = window.setTimeout(() => setStage((step) => step + 1), 460);
        return () => window.clearTimeout(timer);
    }, [stage]);
    if (!quizoraSlugs.has(project.slug)) return null;
    const submitted = sample === 'correct' ? ['B','A','C'] : ['B','B','C'];
    const key = ['B','A','C'];
    const score = submitted.filter((value, i) => value === key[i]).length;
    const inProgress = stage >= 0 && stage < phaseTitles.length - 1;
    return (
        <section id="quizora-sample-flow" className="project-motion-demo case-study-section" aria-labelledby={id}>
            <h2 id={id}>Quizora sample data flow</h2>
            <p>Illustrative quiz submission. These sample answers never leave this page and do not affect grades.</p>
            <label className="project-motion-demo__picker">
                <span>Sample answers</span>
                <select value={sample} onChange={(event) => { setSample(event.target.value); setStage(-1); }}>
                    <option value="mixed">Mixed answers (B, B, C)</option>
                    <option value="correct">All correct (B, A, C)</option>
                </select>
            </label>
            <button className="project-motion-demo__button" type="button" aria-disabled={inProgress}
                onClick={() => { if (!inProgress) setStage(0); }}>
                Run sample
            </button>
            <ol className="project-motion-demo__trace" aria-label="Sample workflow">
                {phaseTitles.map((title, index) => (
                    <li key={title} data-reached={index <= stage} aria-current={index === stage ? 'step' : undefined}>
                        <span className="project-motion-demo__stage-number" aria-hidden="true">{index+1}</span>
                        {title}
                    </li>
                ))}
            </ol>
            <p className="project-motion-demo__result" role="status" aria-live="polite">
                {stage < 0 ? 'Choose an input and run the sample.' : inProgress
                    ? `Step ${stage + 1}: ${phaseTitles[stage]}.`
                    : `Sample result: ${score} of ${key.length} correct. ${score === key.length ? 'All sample answers match.' : 'Review sample question 2.'}`}
            </p>
        </section>
    );
}
