import { useEffect, useState } from 'react';

import type { RefObject } from 'react';

/* =========================================
   ARTICLE READING PROGRESS
========================================= */

export default function useReadingProgress(
    articleRef: RefObject<HTMLElement | null>,
): number {

    const [progress, setProgress] = useState(0);

    useEffect(() => {

        let frame: number | null = null;

        const calculateProgress = () => {

            const article = articleRef.current;

            if (!article) {
                return;
            }

            const rect =
                article.getBoundingClientRect();

            const readingOffset = 100;

            const readableHeight =
                rect.height -
                window.innerHeight +
                readingOffset;

            let percentage: number;

            if (readableHeight <= 0) {

                percentage =
                    rect.bottom <= window.innerHeight
                        ? 100
                        : 0;

            } else {

                percentage =
                    (
                        (readingOffset - rect.top) /
                        readableHeight
                    ) * 100;
            }

            setProgress(
                Math.min(
                    100,
                    Math.max(0, percentage),
                ),
            );
        };

        const handleScroll = () => {

            if (frame !== null) {
                return;
            }

            frame = window.requestAnimationFrame(() => {

                calculateProgress();

                frame = null;

            });
        };

        window.addEventListener(
            'scroll',
            handleScroll,
            { passive: true },
        );

        window.addEventListener(
            'resize',
            handleScroll,
        );

        const observer =
            typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(handleScroll)
                : null;

        if (articleRef.current) {
            observer?.observe(articleRef.current);
        }

        handleScroll();

        return () => {

            window.removeEventListener(
                'scroll',
                handleScroll,
            );

            window.removeEventListener(
                'resize',
                handleScroll,
            );

            observer?.disconnect();

            if (frame !== null) {
                window.cancelAnimationFrame(frame);
            }
        };

    }, [articleRef]);

    return progress;
}