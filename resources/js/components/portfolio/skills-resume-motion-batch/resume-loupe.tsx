import { createPortal } from 'react-dom';
import { useEffect, useId, useRef, useState } from 'react';
import { ScanSearch, X } from 'lucide-react';

import './resume-loupe.css';

type Section = { element: HTMLElement; heading: HTMLElement; label: string };

export default function ResumeLoupe() {
    const name = useId();
    const tool = useRef<HTMLDivElement>(null);
    const chooser = useRef<HTMLSelectElement>(null);
    const [sections, setSections] = useState<Section[]>([]);
    const [selected, setSelected] = useState(0);
    const [focused, setFocused] = useState<Section | null>(null);

    useEffect(() => {
        const article = tool.current?.closest('#portfolio-resume-document');
        if (!article) return;
        const items: Section[] = [];
        for (const element of article.querySelectorAll<HTMLElement>(':scope > .resume-content-section')) {
            const heading = element.querySelector<HTMLElement>('.resume-section-heading');
            const label = heading?.textContent?.trim();
            if (heading && label) items.push({ element, heading, label });
        }
        setSections(items);
    }, []);

    useEffect(() => {
        if (!focused) return;
        const { element, heading } = focused;
        const prev = heading.getAttribute('tabindex');
        element.dataset.portfolioLoupe = 'on';
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: 'start', behavior: 'instant' });
        return () => {
            delete element.dataset.portfolioLoupe;
            if (prev === null) heading.removeAttribute('tabindex');
            else heading.setAttribute('tabindex', prev);
        };
    }, [focused]);

    const reset = () => {
        setFocused(null);
        chooser.current?.focus({ preventScroll: true });
        chooser.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    };

    return (
        <div ref={tool} id="resume-detail-loupe" className="portfolio-resume-loupe">
            {sections.length > 0 && (
                <>
                    <div className="portfolio-resume-loupe__intro">
                        <ScanSearch size={22} aria-hidden="true" />
                        <div>
                            <h3>Résumé Detail Loupe</h3>
                            <p>Enlarge one section of the online résumé. Downloads and print stay the same.</p>
                        </div>
                    </div>
                    <div className="portfolio-resume-loupe__controls">
                        <label htmlFor={name}>Résumé section</label>
                        <select ref={chooser} id={name} value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
                            {sections.map((section, index) => <option key={index} value={index}>{section.label}</option>)}
                        </select>
                        <button type="button" onClick={() => setFocused(sections[selected])}>Enlarge section</button>
                        {focused && <button type="button" onClick={reset}>Reset loupe</button>}
                    </div>
                </>
            )}
            {focused && createPortal(
                <button type="button" className="portfolio-resume-loupe__return" onClick={reset}>
                    <X size={16} aria-hidden="true" /> Reset loupe and return
                </button>,
                focused.element,
            )}
        </div>
    );
}
