import { useEffect, useState, type RefObject } from 'react';

import './case-study-motion-progress.css';

type SectionLink = { id: string; label: string };
type ReadingState = { sections: SectionLink[]; activeId: string | null; percent: number };
const initialState: ReadingState = { sections: [], activeId: null, percent: 0 };

export default function CaseStudyProgress({
    contentRef,
    projectSlug,
}: {
    contentRef: RefObject<HTMLDivElement | null>;
    projectSlug: string;
}) {
    const [reading, setReading] = useState(initialState);

    useEffect(() => {
        const root = contentRef.current;
        if (!root) return;

        const navbar = document.querySelector<HTMLElement>('.portfolio-navbar');
        let frame: number | null = null;
        let headerHeight = -1;

        function measure() {
            frame = null;
            if (!root) return;

            const sections = Array.from(root.children).flatMap((element) => {
                if (!(element instanceof HTMLElement) || !element.id.startsWith('project-')) return [];
                const label = element.querySelector('h2')?.textContent?.trim();
                if (!label) return [];
                return [{ id: element.id, label, rect: element.getBoundingClientRect() }];
            });

            if (sections.length === 0) {
                setReading((prior) => prior.sections.length ? initialState : prior);
                return;
            }

            const viewport = window.innerHeight;
            const navbarRect = navbar?.getBoundingClientRect();
            const height = Math.round(navbarRect?.height ?? 0);
            if (headerHeight !== height) {
                headerHeight = height;
                root.style.setProperty('--pf-case-header-height', `${height}px`);
            }
            const navbarBottom = Math.max(0, navbarRect?.bottom ?? 0);
            const readingLine = Math.min(viewport * 0.45, navbarBottom + 60);
            const first = sections[0];
            const last = sections[sections.length - 1];
            const totalScroll = Math.max(1, last.rect.bottom - viewport - first.rect.top + readingLine);
            const percent = first.rect.top > readingLine ? 0
                : Math.round(Math.min(1, (readingLine - first.rect.top) / totalScroll) * 100);
            let activeId: string | null = null;
            for (const section of sections) {
                if (section.rect.top <= readingLine) activeId = section.id;
            }
            const links = sections.map(({ id, label }) => ({ id, label }));

            setReading((prior) => {
                if (prior.activeId === activeId && prior.percent === percent
                    && prior.sections.length === links.length
                    && prior.sections.every((link, i) => link.id === links[i].id && link.label === links[i].label)) {
                    return prior;
                }
                return { sections: links, activeId, percent };
            });
        }

        function schedule() {
            if (frame === null) frame = window.requestAnimationFrame(measure);
        }

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        window.addEventListener('hashchange', schedule);
        const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
        resize?.observe(root);
        if (navbar) resize?.observe(navbar);
        const changes = new MutationObserver(schedule);
        changes.observe(root, { childList: true });
        schedule();

        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('hashchange', schedule);
            resize?.disconnect();
            root.style.removeProperty('--pf-case-header-height');
            changes.disconnect();
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, [contentRef, projectSlug]);

    if (reading.sections.length === 0) return null;

    const activeLabel = reading.sections.find(({ id }) => id === reading.activeId)?.label;

    return (
        <>
            <nav className="pf-case-progress" aria-label="Case study sections">
                <p>In this case study</p>
                <ul>
                    {reading.sections.map(({ id, label }) => (
                        <li key={id}>
                            <a href={`#${id}`} aria-current={reading.activeId === id ? 'location' : undefined}>
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
            <div className="pf-case-progress-meter">
                <div aria-hidden="true">
                    <span>{activeLabel ?? 'Case study'}</span>
                    <span>{reading.percent}% read</span>
                </div>
                <progress
                    value={reading.percent}
                    max={100}
                    aria-label="Case study reading progress"
                    aria-valuetext={activeLabel ? `${reading.percent}% read, ${activeLabel}` : `${reading.percent}% read`}
                />
            </div>
        </>
    );
}
