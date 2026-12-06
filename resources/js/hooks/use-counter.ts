import { useEffect, useState } from 'react';

/* =========================================
   ANIMATED COUNTER HOOK
========================================= */

export function useCounter(
    target: number,
    enabled: boolean,
    duration: number = 1500,
): number {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (reduceMotion || duration <= 0) {
            setCount(target);
            return;
        }

        let frameId: number;

        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;

            const progress = Math.min(
                elapsed / duration,
                1,
            );

            const easeOut =
                1 - Math.pow(1 - progress, 3);

            setCount(
                Math.round(target * easeOut),
            );

            if (progress < 1) {
                frameId =
                    requestAnimationFrame(animate);
            }
        };

        frameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(frameId);
        };
    }, [target, enabled, duration]);

    return count;
}