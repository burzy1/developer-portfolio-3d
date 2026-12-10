import { useEffect, useId, useState, useSyncExternalStore } from 'react';

import './architecture-explorer.css';

type ArchitectureStep = {
    id: number;
    title: string;
    description: string;
    technologies: readonly string[];
};

type Props = {
    projectTitle: string;
    steps: readonly ArchitectureStep[];
    isCarRental: boolean;
};

const sampleFlow: readonly ArchitectureStep[] = [
    {
        id: 1,
        title: 'Search',
        description:
            'The visitor picks their dates and filters. The frontend sends the criteria to Laravel, which validates them and looks up matching cars.',
        technologies: ['Browser', 'Laravel'],
    },
    {
        id: 2,
        title: 'Availability check',
        description:
            'Laravel compares the requested interval with existing bookings for the same car. If the dates overlap, the visitor can choose another car or change their dates.',
        technologies: ['Laravel', 'Date ranges'],
    },
    {
        id: 3,
        title: 'Booking',
        description:
            'For a real booking, the server validates the request and checks availability again before saving. The portfolio demo is separate and never creates a real reservation.',
        technologies: ['Request validation', 'Booking rules'],
    },
    {
        id: 4,
        title: 'Database',
        description:
            'A booking belongs to one car and records its date range and status. The server can use those records when it checks the next request.',
        technologies: ['MySQL', 'Cars', 'Bookings'],
    },
];

const stepDurationMs = 6000;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function canPlayGuidedMotion() {
    return !window.matchMedia(reducedMotionQuery).matches
        && document.documentElement.dataset.portfolioMotion !== 'reduced'
        && document.visibilityState === 'visible';
}

function monitorGuidedMotion(notify: () => void) {
    const media = window.matchMedia(reducedMotionQuery);
    const preference = new MutationObserver(notify);
    media.addEventListener('change', notify);
    document.addEventListener('visibilitychange', notify);
    preference.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-portfolio-motion'],
    });
    return () => {
        media.removeEventListener('change', notify);
        document.removeEventListener('visibilitychange', notify);
        preference.disconnect();
    };
}

export default function ArchitectureExplorer({ projectTitle, steps, isCarRental }: Props) {
    const headingId = useId();
    const detailId = useId();
    const [selection, setSelection] = useState({ published: false, index: 0 });
    const [playing, setPlaying] = useState(false);
    const guidedAllowed = useSyncExternalStore(monitorGuidedMotion, canPlayGuidedMotion, () => false);
    const authored = steps.filter((step) => step.title.trim() && step.description.trim());
    const showingJourney = isCarRental && (!selection.published || authored.length === 0);
    const layers = showingJourney ? sampleFlow : authored;
    const selected = Math.min(selection.index, layers.length - 1);
    const current = layers[selected];
    const lastStep = selected >= layers.length - 1;
    const controlHintId = useId();

    useEffect(() => {
        if (!playing) return;
        if (!guidedAllowed || lastStep) {
            const stop = window.setTimeout(() => setPlaying(false), 0);
            return () => window.clearTimeout(stop);
        }
        const next = window.setTimeout(() => {
            if (!canPlayGuidedMotion()) {
                setPlaying(false);
                return;
            }
            setSelection((value) => ({ ...value, index: selected + 1 }));
            if (selected + 1 >= layers.length - 1) setPlaying(false);
        }, stepDurationMs);
        return () => window.clearTimeout(next);
    }, [guidedAllowed, lastStep, layers.length, playing, selected]);

    function selectStep(published: boolean, index: number) {
        setPlaying(false);
        setSelection({ published, index });
    }

    function togglePlayback() {
        if (playing) {
            setPlaying(false);
        } else if (guidedAllowed) {
            if (lastStep) setSelection((value) => ({ ...value, index: 0 }));
            setPlaying(true);
        }
    }

    if (!current) return null;

    const technologies = [...new Set(current.technologies.map((value) => value.trim()).filter(Boolean))];

    return (
        <section id="project-architecture" className="pfe-architecture" aria-labelledby={headingId}>
            <div className="pfe-architecture-surface">
                <header className="pfe-architecture-header">
                    <p className="pfe-architecture-kicker">Engineering walkthrough</p>
                    <h2 id={headingId}>Architecture Explorer</h2>
                    <p>Explore the architecture of {projectTitle}. Select a step to see what happens there.</p>
                    {isCarRental && authored.length > 0 && (
                        <div className="pfe-architecture-views" role="group" aria-label="Architecture view">
                            <button
                                type="button"
                                aria-pressed={showingJourney}
                                onClick={() => selectStep(false, 0)}
                            >
                                Booking journey
                            </button>
                            <button
                                type="button"
                                aria-pressed={!showingJourney}
                                onClick={() => selectStep(true, 0)}
                            >
                                Published architecture
                            </button>
                        </div>
                    )}
                    {showingJourney && (
                        <p className="pfe-architecture-note">Conceptual walkthrough, not a live system trace.</p>
                    )}
                </header>

                {layers.length > 1 && (
                    <div className="pfe-architecture-playback">
                        <button type="button" onClick={togglePlayback} disabled={!guidedAllowed} aria-describedby={controlHintId}>
                            {playing && guidedAllowed ? 'Pause walkthrough' : lastStep ? 'Replay walkthrough' : selected > 0 ? 'Resume walkthrough' : 'Play walkthrough'}
                        </button>
                        <p id={controlHintId}>
                            {guidedAllowed
                                ? 'Advance every six seconds, or pick a step to explore at your own pace.'
                                : 'Guided playback is off in reduced motion. You can still choose any step.'}
                        </p>
                    </div>
                )}

                <ol className="pfe-architecture-flow" aria-label="Architecture steps" data-journey={showingJourney || undefined}>
                    {layers.map((step, index) => (
                        <li key={`${step.id}-${step.title}-${index}`}>
                            <button
                                type="button"
                                aria-pressed={index === selected}
                                aria-controls={detailId}
                                onClick={() => selectStep(!showingJourney, index)}
                            >
                                <span className="pfe-architecture-number" aria-hidden="true">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <span>{step.title}</span>
                            </button>
                        </li>
                    ))}
                </ol>

                <div id={detailId} className="pfe-architecture-detail" aria-live="polite" aria-atomic="true">
                    <div key={`${showingJourney ? 'journey' : 'published'}-${selected}`} className="pfe-architecture-copy">
                        <p className="pfe-architecture-kicker">Step {selected + 1} of {layers.length}</p>
                        <h3>{current.title}</h3>
                        <p>{current.description}</p>
                        {technologies.length > 0 && (
                            <ul className="pfe-architecture-tags" aria-label="Technologies and concepts">
                                {technologies.map((technology) => <li key={technology}>{technology}</li>)}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
