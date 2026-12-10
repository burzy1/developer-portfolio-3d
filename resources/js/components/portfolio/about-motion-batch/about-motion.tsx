import { Link } from '@inertiajs/react';
import { ArrowUpRight, BrainCircuit, Code2, Compass, Layers3, MapPin } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

import usePortfolioContent from '@/hooks/use-portfolio-content';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';

import './about-motion.css';
import useExistingAboutPortrait from './portrait-enhancement';

export function LayeredPortrait({ src, alt }: { src: string; alt: string }) {
    const reset = (element: HTMLElement) => {
        element.style.removeProperty('--b24-portrait-x');
        element.style.removeProperty('--b24-portrait-y');
    };

    const move = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'mouse' ||
            !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches ||
            document.documentElement.dataset.portfolioMotion === 'reduced') return;
        const element = event.currentTarget;
        const { left, top, width, height } = element.getBoundingClientRect();
        if (!width || !height) return;
        const ratio = (point: number, start: number, size: number) =>
            Math.max(-1, Math.min(1, (point - start) * 2 / size - 1));
        element.style.setProperty('--b24-portrait-x', String(ratio(event.clientX, left, width)));
        element.style.setProperty('--b24-portrait-y', String(ratio(event.clientY, top, height)));
    };

    return (
        <div className="b24-portrait" data-motion-feature="B01"
            onPointerMove={move}
            onPointerLeave={(event) => reset(event.currentTarget)}
            onPointerCancel={(event) => reset(event.currentTarget)}>
            <span className="b24-portrait__background" aria-hidden="true" />
            <img src={src} alt={alt} loading="lazy" className="about-image b24-portrait__image" />
            <span className="b24-portrait__foreground" aria-hidden="true" />
        </div>
    );
}

const focuses = [
    {
        name: 'Web',
        icon: Code2,
        source: 'development',
        project: 'prestige-exotic-car-rental',
        description: 'Explore web interfaces and application workflows in the published case studies.',
    },
    {
        name: 'Architecture',
        icon: Layers3,
        source: 'architecture',
        project: 'hotel-room-management-system',
        description: 'Explore how the published projects organize their application and data layers.',
    },
    {
        name: 'AI',
        icon: BrainCircuit,
        source: 'ai',
        project: 'advanced-javascript-quiz-app',
        description: 'Explore the AI and data topics covered in the published portfolio.',
    },
] as const;

function CareerCompass() {
    const { about } = usePortfolioContent();
    const { projects } = usePortfolioProjects();
    const [selected, setSelected] = useState(0);
    const focus = focuses[selected];
    const project = projects.find((item) => item.slug === focus.project && !item.isPlaceholder);
    const description = about?.specializations.find(({ icon }) => icon === focus.source)?.description || focus.description;

    return (
        <section className="b24-about-card" data-motion-feature="B07" id="career-compass" aria-labelledby="career-compass-heading">
            <span className="b24-about-eyebrow"><Compass size={17} aria-hidden="true" /> PROFESSIONAL FOCUS</span>
            <h2 id="career-compass-heading">Career Compass</h2>
            <div className="b24-compass__layout">
                <div className="b24-compass__dial" aria-hidden="true">
                    <svg viewBox="0 0 180 180" focusable="false">
                        <circle cx="90" cy="90" r="77" />
                        <circle cx="90" cy="90" r="66" strokeDasharray="2 8" />
                        <path d="M90 28V152 M28 90H152" />
                        <g className="b24-compass__needle" style={{ transform: `rotate(${selected === 0 ? 0 : selected === 1 ? 120 : -120}deg)` }}>
                            <path d="M90 38 108 106 90 98 72 106Z" />
                            <path d="M90 142 78 110 90 115 102 110Z" />
                        </g>
                        <circle cx="90" cy="90" r="6" className="b24-compass__pin" />
                    </svg>
                </div>
                <div>
                    <div className="b24-compass__options" role="group" aria-label="Choose professional focus">
                        {focuses.map(({ name, icon: Icon }, index) => (
                            <button key={name} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
                                <Icon size={16} aria-hidden="true" /> {name}
                            </button>
                        ))}
                    </div>
                    <div aria-live="polite" className="b24-compass__description">
                        <p>{description}</p>
                        {project ? (
                            <Link href={`/projects/${project.slug}`}>Explore {project.title}<ArrowUpRight size={16} aria-hidden="true" /></Link>
                        ) : (
                            <Link href="/projects">Browse published projects<ArrowUpRight size={16} aria-hidden="true" /></Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

function BiographyRoute() {
    const { about } = usePortfolioContent();
    const node = useRef<HTMLElement>(null);
    const [seen, setSeen] = useState(false);
    const confirmed = about?.paragraphs.some((paragraph) =>
        /\b(?:from|grew up in|raised in|originally from|am from)\s+Malakand\b[\s\S]{0,150}\b(?:stud(?:ying|ies|y)|pursu(?:ing|es)|based|liv(?:e|es|ing)|moved|currently)[\s\S]{0,90}\bIslamabad\b/i.test(paragraph),
    );
    useEffect(() => {
        const element = node.current;
        if (!confirmed || !element) return;
        if (typeof IntersectionObserver === 'undefined') {
            setSeen(true);
            return;
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) {
                setSeen(true);
                observer.disconnect();
            }
        }, { threshold: 0.3 });
        observer.observe(element);
        return () => observer.disconnect();
    }, [confirmed]);

    if (!confirmed) return null;
    return (
        <section ref={node} className="b24-about-card b24-bio-route" data-motion-feature="B08"
            id="biography-route" aria-labelledby="biography-route-heading" data-seen={seen}>
            <span className="b24-about-eyebrow"><MapPin size={17} aria-hidden="true" /> BIOGRAPHY</span>
            <h2 id="biography-route-heading">From Malakand to Islamabad</h2>
            <svg viewBox="0 0 320 120" aria-hidden="true" focusable="false">
                <path className="b24-bio-route__guide" d="M35 105 237 105 286 78 85 78Z M54 97 256 97 M70 88 273 88 M105 79l-48 26m99-26-49 26m102-26-49 26m100-26-49 26" />
                <path className="b24-bio-route__guide" d="M58 51v42M262 66v27" />
                <path className="b24-bio-route__path" pathLength="1" d="M58 51C115 53 125 18 161 37C202 59 195 77 262 66" />
                <circle cx="58" cy="51" r="6" />
                <circle cx="262" cy="66" r="6" />
            </svg>
            <div className="b24-bio-route__labels">
                <strong>Malakand</strong>
                <strong>Islamabad</strong>
            </div>
            <small>A schematic based on the public biography, not to scale. No live location.</small>
        </section>
    );
}

export default function AboutMotionBatch() {
    useExistingAboutPortrait();
    return (
        <div className="portfolio-container b24-about-motion">
            <CareerCompass />
            <BiographyRoute />
        </div>
    );
}
