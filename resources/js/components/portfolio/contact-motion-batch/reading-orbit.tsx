import { ArrowUp } from 'lucide-react';
import { useEffect, useRef } from 'react';

import './reading-orbit.css';

export default function ReadingOrbit() {
    const arcRef = useRef<SVGCircleElement>(null);

    useEffect(() => {
        const root = document.scrollingElement ?? document.documentElement;
        let pendingFrame = 0;

        const measure = () => {
            pendingFrame = 0;
            const distance = root.scrollHeight - root.clientHeight;
            const percent = distance > 0
                ? Math.min(100, Math.max(0, root.scrollTop / distance * 100))
                : 0;

            arcRef.current?.setAttribute('stroke-dashoffset', String(100 - percent));
        };

        const schedule = () => {
            if (!pendingFrame) pendingFrame = window.requestAnimationFrame(measure);
        };

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        window.addEventListener('pageshow', schedule);
        const resize = new ResizeObserver(schedule);
        resize.observe(document.body);
        measure();

        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('pageshow', schedule);
            resize.disconnect();
            if (pendingFrame) window.cancelAnimationFrame(pendingFrame);
        };
    }, []);

    const goToTop = () => {
        const reduce = document.documentElement.dataset.portfolioMotion === 'reduced'
            || window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches;
        document.getElementById('portfolio-main-content')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
    };

    return (
        <button
            type="button"
            className="portfolio-back-top portfolio-reading-orbit"
            onClick={goToTop}
            aria-label="Scroll back to top"
            title="Back to top"
        >
            <svg aria-hidden="true" focusable="false" className="portfolio-reading-orbit__ring" viewBox="0 0 40 40">
                <circle className="portfolio-reading-orbit__track" cx="20" cy="20" r="16" />
                <circle
                    ref={arcRef}
                    className="portfolio-reading-orbit__progress"
                    cx="20"
                    cy="20"
                    r="16"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset="100"
                    transform="rotate(-90 20 20)"
                />
            </svg>
            <ArrowUp size={17} aria-hidden="true" />
        </button>
    );
}
