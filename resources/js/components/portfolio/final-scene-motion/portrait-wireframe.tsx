import { useEffect, useRef } from 'react';

import { canUseSceneMotion } from './motion';

export default function PortraitWireframe() {
    const overlay = useRef<SVGSVGElement>(null);
    const played = useRef(false);

    useEffect(() => {
        const element = overlay.current;
        const frame = element?.parentElement;
        const photo = frame?.querySelector<HTMLImageElement>('img.about-image');
        if (!element || !frame || !photo || played.current || !('IntersectionObserver' in window)) return;
        let inView = false;
        const attempt = () => {
            if (played.current || !inView || !photo.complete || photo.naturalWidth < 1 || !canUseSceneMotion()) return;
            played.current = true;
            frame.dataset.finalPortraitReveal = 'played';
            observer.disconnect();
        };
        const observer = new IntersectionObserver(([entry]) => {
            inView = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.26);
            attempt();
        }, { threshold: 0.26 });
        observer.observe(frame);
        photo.addEventListener('load', attempt);
        return () => {
            observer.disconnect();
            photo.removeEventListener('load', attempt);
            delete frame.dataset.finalPortraitReveal;
        };
    }, []);

    return (
        <svg ref={overlay} className="final-portrait-wireframe" viewBox="0 0 320 400"
            preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
            <path className="final-portrait-wireframe__grid"
                d="M0 72h320M0 120h320M0 168h320M0 216h320M0 264h320M0 312h320M40 0v400M88 0v400M136 0v400M184 0v400M232 0v400M280 0v400" />
            <g className="final-portrait-wireframe__mesh">
                <path d="M84 368 105 325 126 310 136 276 111 249 94 212 93 140 111 97 151 77 200 85 228 115 240 148 230 211 213 247 185 277 190 312 227 327 250 368Z" />
                <path d="M111 97 139 110 151 77 181 113 200 85 210 124 228 115M93 140l46-30 42 3 29 11 30 24-47 14-31-12-36 14-33-24M94 212l32-48 14 33-46 15 50 19-33 18 25 27 25-24 24 25 28-30-31-18 48-18-52-15 15-34 37 49M126 164l36-14-22 47 19 17 19-18-16-46M140 197l4 34 15-17 23 15-4-33M144 231l17 21 21-23m-46 47 24 19 25-18m-25 18-34 15 34 58 30-56-30-17M105 325l55 43 67-41" />
                <path d="M58 368h204M76 59h168M65 67v55m190-55v55M75 334v23m169-23v23" opacity=".65" />
            </g>
        </svg>
    );
}
