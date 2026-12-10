import { useState } from 'react';

import { immersiveAllowed } from './motion';
import './skills-motion.css';

const stages = [
    {
        label: 'Visitor', tech: 'React · TypeScript',
        detail: 'React draws the page in your browser. TypeScript describes the shape of data React expects; CSS and Tailwind control layout, colors and motion.',
        example: 'You open /projects and choose a case study.',
    },
    {
        label: 'Bridge', tech: 'Inertia',
        detail: 'Inertia connects Laravel routes to React pages. Laravel chooses the page and sends its data as props, so the public project listing does not need a separate REST endpoint.',
        example: 'Inertia loads the Projects view and passes the published project data to it.',
    },
    {
        label: 'Server', tech: 'Laravel · PHP',
        detail: 'Laravel is responsible for routes, validation and access control. When an admin saves a record, the server checks the inputs before storing it.',
        example: 'Laravel serves the public case study only if the project is published.',
    },
    {
        label: 'Storage', tech: 'Eloquent · MySQL',
        detail: 'Eloquent is Laravel’s data layer. It reads and writes records in your configured database. In MySQL, project details, technologies and their relationships are stored in tables.',
        example: 'Editing a project in the dashboard updates the database, not a React file.',
    },
] as const;

export default function StackMap() {
    const [{ selected, animate }, select] = useState({ selected: 0, animate: false });
    const [{ exploded, deckMotion }, setExploded] = useState({ exploded: false, deckMotion: false });
    const step = stages[selected];

    return (
        <section className="portfolio-section om-map" data-om-map-motion={animate ? "on" : undefined} aria-labelledby="om-map-title">
            <div className="portfolio-container">
                <div className="om-map-shell">
                    <header className="om-map-header">
                        <span className="om-kicker">UNDER THE HOOD</span>
                        <h2 id="om-map-title">How this portfolio works</h2>
                        <p>Follow a project from your browser to the database. Select a layer to see what it does.</p>
                    </header>
                    <figure className="osm-stack" data-exploded={exploded} data-animate={deckMotion} aria-labelledby="osm-stack-caption">
                        <div className="osm-stack-graphic" aria-hidden="true">
                            <div className="osm-stack-deck">
                                {stages.map((stage, index) => (
                                    <div key={stage.label} className={`osm-stack-slab osm-stack-slab-${index}`} data-selected={selected === index}>
                                        <span>0{index + 1}</span> {stage.label}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <figcaption id="osm-stack-caption">{exploded ? 'Separated system layers' : 'The portfolio as one system'}</figcaption>
                        <button type="button" className="osm-stack-toggle" onClick={() => setExploded((value) => ({ exploded: !value.exploded, deckMotion: immersiveAllowed() }))} aria-pressed={exploded}>
                            {exploded ? 'Reassemble layers' : 'Explode layers'}
                        </button>
                    </figure>
                    <div className="om-map-body">
                        <ol className="om-map-layers" aria-label="Portfolio architecture layers">
                            {stages.map((stage, index) => (
                                <li key={stage.label}>
                                    <button
                                        type="button"
                                        className="om-layer"
                                        aria-pressed={index === selected}
                                        aria-controls="om-map-detail"
                                        onClick={() => select({ selected: index, animate: immersiveAllowed() })}
                                    >
                                        <span className="om-layer-index">0{index + 1}</span>
                                        <span><strong>{stage.label}</strong><small>{stage.tech}</small></span>
                                        <span className="om-layer-dot" aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ol>
                        <div className="om-map-detail" id="om-map-detail" aria-live="polite" aria-atomic="true">
                            <div key={step.label} className="om-detail-content">
                                <span className="om-kicker">LAYER 0{selected + 1} / 04</span>
                                <h3>{step.tech}</h3>
                                <p>{step.detail}</p>
                                <p className="om-example"><strong>Example</strong><br />{step.example}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
