import { useEffect, useState } from 'react';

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

            <ol>

                {sections.map((section, index) => (

                    <li key={section.id}>

                        <a
                            href={`#${getBlogSectionId(section.id)}`}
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

        </nav>
    );
}