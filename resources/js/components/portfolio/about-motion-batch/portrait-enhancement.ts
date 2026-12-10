import { useEffect } from 'react';

import './portrait-enhancement.css';

function findPortrait() {
    const selectors = [
        '#about-me [data-about-portrait] img, #about-me img[data-about-portrait]',
        '#about-me .about-image-card img',
        '#about-me img.about-image, #about-me .about-visual img',
        'main .about-image-card img, main img.about-image',
    ];
    for (const selector of selectors) {
        const found = document.querySelectorAll<HTMLImageElement>(selector);
        if (found.length === 1) return found[0];
        if (found.length > 1) return null;
    }
    // A custom image is only eligible as a fallback if it is the sole
    // photograph inside the existing About landmark.
    const fallback = document.querySelectorAll<HTMLImageElement>('#about-me img');
    return fallback.length === 1 ? fallback[0] : null;
}

export default function useExistingAboutPortrait() {
    useEffect(() => {
        const photo = findPortrait();
        if (!photo || photo.closest('.b24-portrait')) return;
        const wrapper = photo.closest<HTMLElement>('.about-image-card, [data-about-portrait]');
        const frame = wrapper && wrapper !== photo ? wrapper : photo.parentElement;
        if (!frame) return;
        const decoration = frame.closest('.about-visual')?.querySelector<HTMLElement>('.about-image-decoration');
        const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
        const decorated = decoration ? [photo, decoration] : [photo];
        const clear = () => {
            for (const element of decorated) {
                element.style.removeProperty('--batch-portrait-x');
                element.style.removeProperty('--batch-portrait-y');
            }
        };
        const update = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse' || !media.matches ||
                document.documentElement.dataset.portfolioMotion === 'reduced') return;
            const { left, top, width, height } = frame.getBoundingClientRect();
            if (!width || !height) return;
            const x = Math.min(1, Math.max(-1, (event.clientX - left) / width * 2 - 1));
            const y = Math.min(1, Math.max(-1, (event.clientY - top) / height * 2 - 1));
            for (const element of decorated) {
                element.style.setProperty('--batch-portrait-x', x.toFixed(3));
                element.style.setProperty('--batch-portrait-y', y.toFixed(3));
            }
        };
        photo.setAttribute('data-batch-motion-portrait', '');
        decoration?.setAttribute('data-batch-motion-portrait-border', '');
        frame.addEventListener('pointermove', update, { passive: true });
        frame.addEventListener('pointerleave', clear);
        frame.addEventListener('pointercancel', clear);
        media.addEventListener('change', clear);
        return () => {
            frame.removeEventListener('pointermove', update);
            frame.removeEventListener('pointerleave', clear);
            frame.removeEventListener('pointercancel', clear);
            media.removeEventListener('change', clear);
            photo.removeAttribute('data-batch-motion-portrait');
            decoration?.removeAttribute('data-batch-motion-portrait-border');
            clear();
        };
    }, []);
}
