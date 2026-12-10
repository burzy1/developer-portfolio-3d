import { useId, useState, type ReactNode } from 'react';
import './next-3d.css';

export function DepthPanel({ id, number, title, children }: {
    id: string;
    number: string;
    title: string;
    children: ReactNode;
}) {
    const [depth, setDepth] = useState(false);
    const titleId = useId();

    return (
        <section className="portfolio-section n10-panel" id={id} aria-labelledby={titleId} data-depth={depth ? 'on' : 'off'}>
            <div className="portfolio-container">
                <div className="n10-shell">
                    <header className="n10-header">
                        <div>
                            <p className="n10-eyebrow">Interactive portfolio · {number}</p>
                            <h2 id={titleId}>{title}</h2>
                        </div>
                        <button className="n10-button n10-toggle" type="button" aria-pressed={depth} onClick={() => setDepth(!depth)}>3D depth</button>
                    </header>
                    {children}
                </div>
            </div>
        </section>
    );
}
