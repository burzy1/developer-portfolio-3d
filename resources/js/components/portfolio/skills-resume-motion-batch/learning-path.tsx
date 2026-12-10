import { useId, useState } from 'react';
import { ArrowDownRight, Route } from 'lucide-react';
import type { LearningMilestone, LearningStatus } from '@/types/portfolio';
import './learning-path.css';

const statusLabels: Record<LearningStatus, string> = {
    completed: 'Completed',
    'in-progress': 'Currently learning',
    planned: 'Future goal',
};

export default function LearningPath({ milestones }: { milestones: LearningMilestone[] }) {
    const label = useId();
    const [selected, setSelected] = useState(milestones[0]?.id);
    const activeIndex = Math.max(0, milestones.findIndex((item) => item.id === selected));
    const active = milestones[activeIndex];
    if (!active) return null;
    const start = Math.max(0, Math.min(activeIndex - 4, milestones.length - 9));
    const window = milestones.slice(start, start + 9);
    const points = window.map((milestone, index) => ({
        x: window.length === 1 ? 360 : 35 + index * 650 / (window.length - 1),
        y: index % 2 ? 66 : 34,
        id: milestone.id,
    }));
    const path = points.slice(1).reduce((d, point, index) => {
        const from = points[index];
        const middle = (point.x + from.x) / 2;
        return `${d} C ${middle} ${from.y}, ${middle} ${point.y}, ${point.x} ${point.y}`;
    }, `M ${points[0].x} ${points[0].y}`);
    const reveal = window.length > 1 ? 100 * (activeIndex - start) / (window.length - 1) : 0;

    return (
        <section id="learning-path-trace" className="portfolio-learning-path" aria-labelledby={label}>
            <header className="portfolio-learning-path__header">
                <Route size={22} aria-hidden="true" />
                <div>
                    <h3 id={label}>Learning Path Trace</h3>
                    <p>Choose a milestone to see where it sits in my learning roadmap.</p>
                </div>
            </header>
            <svg className="portfolio-learning-path__diagram" viewBox="0 0 720 100" aria-hidden="true" focusable="false">
                <path className="portfolio-learning-path__rail" d={path} />
                <path className="portfolio-learning-path__trace" d={path} pathLength={100}
                    strokeDasharray={`${reveal} 100`} />
                {points.map(({ x, y, id }) => (
                    <circle key={id} cx={x} cy={y} r={id === active.id ? 9 : 5}
                        data-current={id === active.id}
                        className="portfolio-learning-path__point" />
                ))}
            </svg>
            <div role="group" aria-label="Learning milestones" className="portfolio-learning-path__steps">
                {milestones.map((item, index) => (
                    <button key={item.id} type="button" aria-pressed={item.id === active.id}
                        onClick={() => setSelected(item.id)}>
                        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                        {item.title}
                    </button>
                ))}
            </div>
            <div className="portfolio-learning-path__detail" aria-live="polite">
                <p className="portfolio-learning-path__status">{statusLabels[active.status]}</p>
                <h4>{active.title}</h4>
                <p>{active.description}</p>
                <a href={`#learning-milestone-${active.id}`}>
                    Go to milestone <ArrowDownRight size={16} aria-hidden="true" />
                </a>
            </div>
        </section>
    );
}
