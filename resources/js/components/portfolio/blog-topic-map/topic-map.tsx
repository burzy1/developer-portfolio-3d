import { Grid2X2, Network } from 'lucide-react';
import { useState } from 'react';

import type { PortfolioBlogPost } from '@/types/portfolio';

import './topic-map.css';

type Topic = { key: string; label: string; count: number };
const topicLimit = 8;

export function topicKey(value: string) {
    const clean = value.normalize('NFKC').trim().replace(/\s+/g, ' ');
    return clean ? `topic:${clean.toLowerCase()}` : '';
}

export function buildTopics(posts: PortfolioBlogPost[]): Topic[] {
    const topics = new Map<string, Topic>();
    for (const post of posts) {
        const accounted = new Set<string>();
        for (const tag of post.tags) {
            const key = topicKey(tag);
            if (!key || accounted.has(key)) continue;
            accounted.add(key);
            const current = topics.get(key);
            if (current) current.count++;
            else topics.set(key, { key, label: tag.trim().replace(/\s+/g, ' '), count: 1 });
        }
    }
    return [...topics.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export default function BlogTopicMap({
    topics,
    selected,
    onChoose,
}: {
    topics: Topic[];
    selected: string;
    onChoose: (key: string) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    if (!topics.length) return null;
    const popular = [...topics].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    const visible = expanded ? popular : popular.slice(0, topicLimit);
    const active = popular.find(({ key }) => key === selected);
    if (!expanded && active && !visible.includes(active)) visible[topicLimit - 1] = active;

    return (
        <section id="blog-topic-map" className="portfolio-topic-map" aria-labelledby="blog-topic-map-heading">
            <header className="portfolio-topic-map__header">
                <Network size={22} aria-hidden="true" />
                <div>
                    <h3 id="blog-topic-map-heading">3D Blog Topic Map</h3>
                    <p>Pick a topic to filter the articles below. Counts are across all published posts.</p>
                </div>
            </header>
            <div className="portfolio-topic-map__controls">
                <button type="button" className="portfolio-topic-map__reset"
                    aria-pressed={selected === 'all'} onClick={() => onChoose('all')}>
                    <Grid2X2 size={16} aria-hidden="true" /> All Topics
                </button>
                {topics.length > topicLimit && (
                    <button type="button" aria-expanded={expanded} aria-controls="blog-topic-nodes"
                        onClick={() => setExpanded((open) => !open)}>
                        {expanded ? 'Show fewer topics' : `Show all ${topics.length} topics`}
                    </button>
                )}
            </div>
            <div className="portfolio-topic-map__scene">
                <div className="portfolio-topic-map__nodes" id="blog-topic-nodes">
                    {visible.map(({ key, label, count }) => (
                        <button className="portfolio-topic-map__node" key={key}
                            type="button" aria-pressed={selected === key}
                            aria-label={`${label}, ${count} published ${count === 1 ? 'article' : 'articles'}`}
                            onClick={() => onChoose(key)}>
                            <span className="portfolio-topic-map__orb-frame" aria-hidden="true">
                                <span className="portfolio-topic-map__orb"><span>{count}</span></span>
                            </span>
                            <span>{label}</span>
                            <span className="portfolio-topic-map__mobile-count" aria-hidden="true">{count}</span>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
