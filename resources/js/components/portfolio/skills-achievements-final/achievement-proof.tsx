import { Link } from '@inertiajs/react';
import { ArrowUpRight, CalendarDays, ExternalLink, ScanSearch } from 'lucide-react';

import type { PortfolioProject } from '@/types/portfolio';
import './achievement-proof.css';

function supportingUrl(value: string | null) {
    if (!value) return null;
    try {
        const link = new URL(value);
        if (['http:', 'https:'].includes(link.protocol) && !link.username && !link.password) return link.href;
    } catch {
        return null;
    }
    return null;
}

export default function AchievementProof({ project, evidenceUrl, date }: {
    project?: PortfolioProject;
    evidenceUrl: string | null;
    date: string | null;
}) {
    const destination = supportingUrl(evidenceUrl);
    const linkedProject = project && !project.isPlaceholder && /^[a-z0-9-]+$/.test(project.slug) ? project : null;
    if (!linkedProject && !destination) {
        return <p className="portfolio-achievement-proof__missing">No supporting link published.</p>;
    }

    return (
        <details className="portfolio-achievement-proof">
            <summary><ScanSearch size={16} aria-hidden="true" /> Show Evidence</summary>
            <div className="portfolio-achievement-proof__panel">
                {date && <p className="portfolio-achievement-proof__date"><CalendarDays size={16} aria-hidden="true" /> {date}</p>}
                <div className="portfolio-achievement-proof__links">
                    {linkedProject && (
                        <Link href={`/projects/${linkedProject.slug}`} className="achievement-action-link">
                            View Related Project <ArrowUpRight size={16} aria-hidden="true" />
                        </Link>
                    )}
                    {destination && (
                        <a href={destination} target="_blank" rel="noopener noreferrer" className="achievement-action-link">
                            View Supporting Evidence <ExternalLink size={16} aria-hidden="true" />
                        </a>
                    )}
                </div>
            </div>
        </details>
    );
}
