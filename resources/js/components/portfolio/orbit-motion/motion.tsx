import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

import './motion.css';

const previews = '.project-image-wrapper, .case-study-cover';
const timeline = '.roadmap-item, .experience-timeline > *';
const properties = ['--om-x', '--om-y', '--om-rx', '--om-ry'] as const;

export function immersiveAllowed() {
    try {
        return window.localStorage.getItem('portfolio-immersive') !== 'off';
    } catch {
        return true;
    }
}

// Only mounted in the public PortfolioLayout. All original DOM stays readable.
export default function PortfolioMotion() {
    const { url } = usePage();

    useEffect(() => {
        const scopedMain = document.getElementById('portfolio-main-content');
        if (!scopedMain) return;
        const main = scopedMain;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        let active: HTMLElement | null = null;
        let frame = 0;
        let x = 0;
        let y = 0;
        const seen = new WeakSet<Element>();
        const watched = new WeakSet<Element>();
        const playing = new Set<Animation>();

        function reset() {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            if (!active) return;
            delete active.dataset.omDepth;
            for (const property of properties) active.style.removeProperty(property);
            active = null;
        }

        function draw() {
            frame = 0;
            if (!active?.isConnected || reduced.matches || document.documentElement.dataset.portfolioMotion === 'reduced' || !immersiveAllowed()) {
                reset();
                return;
            }
            const { left, top, width, height } = active.getBoundingClientRect();
            if (width <= 0 || height <= 0) return;
            const px = Math.min(1, Math.max(0, (x - left) / width));
            const py = Math.min(1, Math.max(0, (y - top) / height));
            active.style.setProperty('--om-x', `${px * 100}%`);
            active.style.setProperty('--om-y', `${py * 100}%`);
            active.style.setProperty('--om-rx', `${(0.5 - py) * 10}deg`);
            active.style.setProperty('--om-ry', `${(px - 0.5) * 12}deg`);
            active.dataset.omDepth = 'active';
        }

        function move(event: PointerEvent) {
            if (event.pointerType !== 'mouse' || !finePointer.matches || reduced.matches || document.documentElement.dataset.portfolioMotion === 'reduced' || !immersiveAllowed()) {
                reset();
                return;
            }
            const element = event.target instanceof Element
                ? event.target.closest<HTMLElement>(previews) : null;
            const preview = element && element.querySelector('img') ? element : null;
            if (active !== preview) reset();
            if (!preview) return;
            active = preview;
            x = event.clientX;
            y = event.clientY;
            if (!frame) frame = requestAnimationFrame(draw);
        }

        function exitPreview(event: PointerEvent) {
            if (active && (!(event.relatedTarget instanceof Node) || !active.contains(event.relatedTarget))) reset();
        }

        function clearMotion() {
            reset();
            for (const animation of playing) animation.cancel();
            playing.clear();
        }

        const observer = typeof IntersectionObserver === 'function'
            ? new IntersectionObserver((entries) => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting || seen.has(target)) continue;
                    seen.add(target);
                    observer?.unobserve(target);
                    if (reduced.matches || document.documentElement.dataset.portfolioMotion === 'reduced' || !immersiveAllowed() || typeof target.animate !== 'function') continue;
                    const animation = target.animate(
                        [{ translate: '0 14px', opacity: 0.65 }, { translate: '0 0', opacity: 1 }],
                        { duration: 430, easing: 'cubic-bezier(.22,1,.36,1)' },
                    );
                    playing.add(animation);
                    const forget = () => { playing.delete(animation); };
                    animation.onfinish = forget;
                    animation.oncancel = forget;
                }
            }, { threshold: 0.12 })
            : null;
        function watchTimelines() {
            if (!observer) return;
            main.querySelectorAll(timeline).forEach((element) => {
                if (watched.has(element)) return;
                watched.add(element);
                observer.observe(element);
            });
        }
        watchTimelines();
        const changes = observer && /^\/(skills|experience)(\?|$)/.test(url) && typeof MutationObserver === 'function'
            ? new MutationObserver(watchTimelines) : null;
        changes?.observe(main, { childList: true, subtree: true });

        main.addEventListener('pointermove', move, { passive: true });
        main.addEventListener('pointerleave', reset);
        main.addEventListener('pointerout', exitPreview);
        window.addEventListener('blur', clearMotion);
        reduced.addEventListener('change', clearMotion);
        finePointer.addEventListener('change', reset);
        const preferenceChange = new MutationObserver(clearMotion);
        preferenceChange.observe(document.documentElement, { attributes: true, attributeFilter: ['data-portfolio-motion'] });

        return () => {
            main.removeEventListener('pointermove', move);
            main.removeEventListener('pointerleave', reset);
            main.removeEventListener('pointerout', exitPreview);
            window.removeEventListener('blur', clearMotion);
            reduced.removeEventListener('change', clearMotion);
            finePointer.removeEventListener('change', reset);
            changes?.disconnect();
            preferenceChange.disconnect();
            observer?.disconnect();
            clearMotion();
        };
    }, [url]);

    return null;
}
