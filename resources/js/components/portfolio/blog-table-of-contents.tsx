import { useEffect, useRef, useState } from 'react';

import './motion-preference/chapters.css';

import { ListTree } from 'lucide-react';

import type {
    BlogContentSection,
} from '@/types/portfolio';

import {
    getBlogSectionId,
} from '@/utils/portfolio/blog';

interface BlogTableOfContentsProps {
    sections: BlogContentSection[];
}

/* =========================================
   ARTICLE TABLE OF CONTENTS
========================================= */

export default function BlogTableOfContents({
    sections,
}: BlogTableOfContentsProps) {

    const [activeSection, setActiveSection] =
        useState<number | null>(null);

    const listRef = useRef<HTMLOListElement>(null);
    const railRef = useRef<HTMLSpanElement>(null);
    const activeRef = useRef<HTMLAnchorElement>(null);

    useEffect(() => {
        const list = listRef.current;
        const rail = railRef.current;
        const active = activeRef.current;
        if (!list || !rail || !active) return;

        const place = () => {
            const origin = list.getBoundingClientRect();
            const destination = active.getBoundingClientRect();
            rail.style.setProperty('--chapter-offset', `${destination.top - origin.top}px`);
            rail.style.setProperty('--chapter-height', `${destination.height}px`);
            rail.dataset.visible = 'true';
        };

        place();
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null;
        observer?.observe(list);
        observer?.observe(active);
        window.addEventListener('resize', place);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', place);
        };
    }, [activeSection, sections]);

    useEffect(() => {

        let frame: number | null = null;

        const updateActiveSection = () => {

            let current =
                sections[0]?.id ?? null;

            for (const section of sections) {

                const element =
                    document.getElementById(
                        getBlogSectionId(section.id),
                    );

                if (
                    element &&
                    element.getBoundingClientRect().top <= 150
                ) {
                    current = section.id;
                }
            }

            setActiveSection(current);
        };

        const handleScroll = () => {

            if (frame !== null) {
                return;
            }

            frame = window.requestAnimationFrame(() => {

                updateActiveSection();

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

            if (frame !== null) {
                window.cancelAnimationFrame(frame);
            }
        };

    }, [sections]);

    if (sections.length === 0) {
        return null;
    }

    return (
        <nav
            className="blog-toc"
            aria-label="Article table of contents"
        >

            <h2>

                <ListTree size={20} />

                Table of Contents

            </h2>

            <div className="portfolio-blog-chapter-list">
            <span ref={railRef} className="portfolio-blog-chapter-rail" aria-hidden="true" />
            <ol ref={listRef}>

                {sections.map((section, index) => (

                    <li key={section.id}>

                        <a
                            href={`#${getBlogSectionId(section.id)}`}
                            ref={activeSection === section.id ? activeRef : undefined}
                            aria-current={
                                activeSection === section.id
                                    ? 'location'
                                    : undefined
                            }
                            className={
                                activeSection === section.id
                                    ? 'blog-toc-active'
                                    : ''
                            }
                        >

                            <span>

                                {String(index + 1)
                                    .padStart(2, '0')}

                            </span>

                            {section.heading}

                        </a>

                    </li>

                ))}

            </ol>
            </div>

        </nav>
    );
}