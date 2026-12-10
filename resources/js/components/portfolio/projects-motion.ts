import { useEffect, useLayoutEffect, useRef } from 'react';
import './projects-motion.css';

type Position = { x: number; y: number; width: number; height: number; node: HTMLElement; wasList: boolean };
const reducedQuery = '(prefers-reduced-motion: reduce)';
const cardSelector = '[data-projects-motion-id]';

function allowed() {
    return typeof window !== 'undefined'
        && typeof HTMLElement.prototype.animate === 'function'
        && !window.matchMedia(reducedQuery).matches
        && document.documentElement.dataset.portfolioMotion !== 'reduced';
}

function measure(root: HTMLElement) {
    const origin = root.getBoundingClientRect();
    const data = new Map<string, Position>();
    for (const node of root.querySelectorAll<HTMLElement>(cardSelector)) {
        const id = node.dataset.projectsMotionId;
        if (!id) continue;
        const bounds = node.getBoundingClientRect();
        data.set(id, { x: bounds.left - origin.left, y: bounds.top - origin.top, width: bounds.width, height: bounds.height, node, wasList: node.parentElement?.classList.contains('project-results-list') ?? false });
    }
    return data;
}

/** A06: React owns filtering and counts; this hook animates only the visual change. */
export function useProjectsMotion(resultSignature: string) {
    const rootRef = useRef<HTMLElement>(null);
    const exitsRef = useRef<HTMLDivElement>(null);
    const previous = useRef<Map<string, Position> | null>(null);
    const active = useRef(new Set<Animation>());

    function resetVisuals() {
        for (const animation of active.current) animation.cancel();
        active.current.clear();
        exitsRef.current?.replaceChildren();
    }

    function capture() {
        const root = rootRef.current;
        const snapshot = root && allowed() ? measure(root) : null;
        previous.current = snapshot;
        if (snapshot) requestAnimationFrame(() => {
            if (previous.current === snapshot) previous.current = null;
        });
    }

    useLayoutEffect(() => {
        const before = previous.current;
        previous.current = null;
        resetVisuals();
        if (!before || !allowed()) return;
        const root = rootRef.current;
        if (!root) return;
        const after = measure(root);

        function run(node: HTMLElement, frames: Keyframe[], duration: number, complete?: () => void) {
            const animation = node.animate(frames, { duration, easing: 'cubic-bezier(.22, 1, .36, 1)' });
            active.current.add(animation);
            const cleanup = () => {
                active.current.delete(animation);
                complete?.();
            };
            animation.addEventListener('finish', cleanup, { once: true });
            animation.addEventListener('cancel', cleanup, { once: true });
        }

        for (const [id, next] of after) {
            const old = before.get(id);
            if (!old) {
                run(next.node, [{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], 185);
                continue;
            }
            const dx = old.x - next.x;
            const dy = old.y - next.y;
            if (Math.abs(dx) + Math.abs(dy) >= 1) {
                run(next.node, [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], 285);
            }
        }

        // Exit cards are visual copies only, not links in the accessibility tree.
        // Limit copies so broad filters cannot multiply the cost on long lists.
        const exits = exitsRef.current;
        if (!exits) return;
        const origin = root.getBoundingClientRect();
        let copied = 0;
        for (const [id, old] of before) {
            if (after.has(id) || old.y + old.height + origin.top < 0 || old.y + origin.top > innerHeight) continue;
            if (copied++ >= 8) break;
            const clone = old.node.cloneNode(true) as HTMLElement;
            clone.removeAttribute('data-projects-motion-id');
            clone.classList.add('projects-motion-exit');
            if (old.wasList) clone.classList.add('project-results-list');
            clone.inert = true;
            clone.style.cssText = `left:${old.x}px;top:${old.y}px;width:${old.width}px;height:${old.height}px`;
            for (const child of clone.querySelectorAll('[id]')) child.removeAttribute('id');
            exits.append(clone);
            run(clone, [{ opacity: 1 }, { opacity: 0 }], 145, () => clone.remove());
        }
    }, [resultSignature]);

    useEffect(() => {
        const media = window.matchMedia(reducedQuery);
        const stopIfReduced = () => { if (!allowed()) resetVisuals(); };
        if (typeof media.addEventListener === 'function') media.addEventListener('change', stopIfReduced);
        const observer = new MutationObserver(stopIfReduced);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-portfolio-motion'] });
        return () => {
            if (typeof media.removeEventListener === 'function') media.removeEventListener('change', stopIfReduced);
            observer.disconnect();
            resetVisuals();
        };
    }, []);

    return { rootRef, exitsRef, capture };
}
