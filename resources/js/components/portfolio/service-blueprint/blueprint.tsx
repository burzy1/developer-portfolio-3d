import { Layers3, ListChecks } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';

import type { DevelopmentProcessStep } from '@/types/portfolio';

import './blueprint.css';

function stepNumber(index: number) {
    return String(index + 1).padStart(2, '0');
}

function BlueprintLayers({ steps, active }: { steps: DevelopmentProcessStep[]; active: number }) {
    const first = Math.min(Math.max(0, active - 3), Math.max(0, steps.length - 7));
    const visible = steps.slice(first, first + 7);
    const spacing = Math.min(25, 108 / Math.max(1, visible.length - 1));
    const order = visible.map((step, index) => ({ step, index: first + index })).reverse();

    return (
        <div className="portfolio-service-blueprint__scene" aria-hidden="true">
            <div className="portfolio-service-blueprint__scene-caption">
                <span>DELIVERY BLUEPRINT</span><span>{stepNumber(active)} / {steps.length}</span>
            </div>
            <svg viewBox="0 0 370 250" focusable="false">
                <path className="portfolio-service-blueprint__guides"
                    d="M33 39v170M330 39v170M21 203h322M21 214h322" />
                {order.map(({ step, index }) => {
                    const picked = index === active;
                    const y = 46 + (index - first) * spacing + (picked ? -11 : 0);
                    return (
                        <g className="portfolio-service-blueprint__layer" key={step.id}
                            data-step={stepNumber(index)} data-active={picked}
                            style={{ transform: `translate(${picked ? 81 : 27}px, ${y}px)` }}>
                            <path className="portfolio-service-blueprint__depth"
                                d="M128 93 282 48v7l-154 45L19 57v-7z" />
                            <path className="portfolio-service-blueprint__plane" d="M19 50 173 6l109 42-154 45z" />
                            <path className="portfolio-service-blueprint__trace"
                                d="M44 49l130-36 84 35-131 37z M100 43l71-20 46 18-71 20z M67 50l55 22m-18-30 45 18m-35 3 106-29m-59 35 54-16" />
                            <text className="portfolio-service-blueprint__number" x="218" y="53">{stepNumber(index)}</text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

export default function ServiceBlueprint({ steps }: { steps: DevelopmentProcessStep[] }) {
    const prefix = useId();
    const [selected, setSelected] = useState(steps[0]?.id);
    const tabs = useRef<Array<HTMLButtonElement | null>>([]);
    if (!steps.length) return null;
    const index = Math.max(0, steps.findIndex((step) => step.id === selected));
    const pick = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const next = ({
            Home: 0, End: steps.length - 1,
            ArrowLeft: (index + steps.length - 1) % steps.length,
            ArrowRight: (index + 1) % steps.length,
        } as Record<string, number>)[event.key];
        if (next === undefined) return;
        event.preventDefault();
        setSelected(steps[next].id);
        tabs.current[next]?.focus();
    };

    return (
        <div className="portfolio-service-blueprint" aria-labelledby={`${prefix}-heading`} role="region">
            <header className="portfolio-service-blueprint__header">
                <Layers3 size={22} aria-hidden="true" />
                <div>
                    <h3 id={`${prefix}-heading`}>3D Service Blueprint</h3>
                    <p>Choose a stage to see what happens at that point in the project.</p>
                </div>
            </header>
            <div className="portfolio-service-blueprint__tabs" role="tablist" aria-label="Development stages">
                {steps.map((step, i) => (
                    <button type="button" role="tab" key={step.id}
                        ref={(element) => { tabs.current[i] = element; }}
                        id={`${prefix}-step-${i}`} aria-controls={`${prefix}-panel-${i}`}
                        aria-selected={i === index} tabIndex={i === index ? 0 : -1}
                        onClick={() => setSelected(step.id)} onKeyDown={pick}>
                        <span aria-hidden="true">{stepNumber(i)}</span> {step.title}
                    </button>
                ))}
            </div>
            <div className="portfolio-service-blueprint__body">
                <BlueprintLayers steps={steps} active={index} />
                {steps.map((step, i) => (
                    <div key={step.id} role="tabpanel" tabIndex={0} hidden={i !== index}
                        id={`${prefix}-panel-${i}`} aria-labelledby={`${prefix}-step-${i}`}
                        className="portfolio-service-blueprint__panel">
                        <p className="portfolio-service-blueprint__stage-label">Stage {stepNumber(i)} of {steps.length}</p>
                        <h4>{step.title}</h4>
                        <p>{step.description}</p>
                        {step.activities.length > 0 && (
                            <>
                                <h5><ListChecks size={16} aria-hidden="true" /> Activities</h5>
                                <ul>
                                    {step.activities.map((activity, item) => <li key={item}>{activity}</li>)}
                                </ul>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
