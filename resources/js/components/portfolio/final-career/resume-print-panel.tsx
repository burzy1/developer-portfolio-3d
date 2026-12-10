import { FileText, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';

import ResumeDocument from '@/components/portfolio/resume-document';
import usePortfolioContent from '@/hooks/use-portfolio-content';
import './career-panels.css';

export default function ResumePrintPanel() {
    const { resume } = usePortfolioContent();
    const [open, setOpen] = useState(false);
    const [jump, setJump] = useState('');
    useEffect(() => {
        const syncHash = () => {
            const id = window.location.hash.slice(1);
            if (id !== 'resume-detail-loupe' && id !== 'portfolio-resume-document') return;
            setOpen(true);
            setJump(id);
        };
        syncHash();
        window.addEventListener('hashchange', syncHash);
        return () => window.removeEventListener('hashchange', syncHash);
    }, []);
    useEffect(() => {
        if (!jump || !open) return;
        document.getElementById(jump)?.scrollIntoView({ block: 'start', behavior: 'instant' });
        setJump('');
    }, [jump, open]);
    if (!resume) return null;
    return (
        <section id="resume-print-preview" className="final-career-preview"
            aria-labelledby="resume-print-preview-heading" data-open={open}>
            <div className="portfolio-container final-career-preview__controls">
                <div>
                    <h2 id="resume-print-preview-heading">Printable résumé preview</h2>
                    <p>Open the online résumé before printing it. The PDF download above is unchanged.</p>
                </div>
                <div className="final-career-preview__actions">
                    <button type="button" className="portfolio-btn-outline"
                        aria-expanded={open} aria-controls="resume-print-preview-content" onClick={() => setOpen((before) => !before)}>
                        <FileText size={18} aria-hidden="true" /> {open ? 'Hide Printable Preview' : 'Show Printable Preview'}
                    </button>
                    {open && <button type="button" className="portfolio-btn-outline" onClick={() => window.print()}>
                        <Printer size={18} aria-hidden="true" /> Print Preview
                    </button>}
                </div>
            </div>
            <div id="resume-print-preview-content" className="final-career-preview__content">
                <ResumeDocument />
            </div>
        </section>
    );
}
