import { Database } from 'lucide-react';
import { useId, useState } from 'react';

import './relationship-explorer.css';

const types = {
    '1:1': 'one to one',
    '1:N': 'one to many',
    'N:1': 'many to one',
    'N:M': 'many to many',
} as const;
type Cardinality = keyof typeof types;
type Relationship = { source: string; target: string; cardinality: Cardinality };
const relationshipPrefix = /^rel\s*:/i;
const relationshipFormat = /^rel\s*:\s*(\S.*?)\s*->\s*(\S.*?)\s*\[(1:1|1:N|N:1|N:M)\]$/i;
const normalize = (text: string) => text.toLowerCase().trim();

function parseDatabase(entries: string[]) {
    const tableNames = new Map<string,string>();
    const links = new Map<string,Relationship>();
    for (const entry of entries) {
        const value = entry.trim();
        if (value && !relationshipPrefix.test(value) && !tableNames.has(normalize(value))) {
            tableNames.set(normalize(value),value);
        }
    }
    for (const entry of entries) {
        const match = relationshipFormat.exec(entry.trim());
        if (!match) continue;
        const source = tableNames.get(normalize(match[1]));
        const target = tableNames.get(normalize(match[2]));
        const cardinality = match[3].toUpperCase() as Cardinality;
        if (!source || !target) continue;
        links.set(JSON.stringify([source,target,cardinality]), { source,target,cardinality });
    }
    return { tables: [...tableNames.values()], links: [...links.values()] };
}

const label = (link: Relationship) => `${link.source} → ${link.target} · ${types[link.cardinality]}`;
const shorten = (value: string, max: number) =>
    value.length > max ? value.slice(0,max - 1) + '…' : value;

function Diagram({ table, linked }: { table: string; linked: Relationship[] }) {
    const shown = linked.slice(0,4);
    const top = 26;
    const lineY = (i: number) => top + 36 * i;
    const height = Math.max(90, 16 + lineY(shown.length - 1));
    return (
        <svg className="portfolio-db-explorer__diagram" aria-hidden="true" focusable="false" viewBox={`0 0 560 ${height}`}>
            <rect x="16" y={height/2-19} width="181" height="38" rx="9" className="portfolio-db-explorer__source" />
            <text x="106" y={height/2+4} textAnchor="middle">{shorten(table,22)}</text>
            {shown.map((link,i) => {
                const y = lineY(i);
                const next = link.source === table ? link.target : link.source;
                return (
                    <g key={label(link)}>
                        <path className="portfolio-db-explorer__path"
                            d={`M197 ${height/2} C 249 ${height/2}, 283 ${y}, 348 ${y}`} pathLength="1" />
                        <rect x="348" y={y-14} width="196" height="28" rx="7" />
                        <text x="446" y={y+4} textAnchor="middle">{shorten(next === table ? table+' (same table)' : next,24)}</text>
                    </g>
                );
            })}
        </svg>
    );
}

export default function RelationshipExplorer({ entries }: { entries: string[] }) {
    const id = useId();
    const { tables, links } = parseDatabase(entries);
    const [choice, setChoice] = useState<string | null>(null);
    const table = choice && tables.includes(choice) ? choice : tables[0];
    if (!table) return null;
    const linked = links.filter(edge => edge.source === table || edge.target === table);

    return (
        <div className="portfolio-db-explorer" id="database-relationships" role="region" aria-labelledby={id}>
            <header>
                <Database size={20} aria-hidden="true" />
                <div>
                    <h3 id={id}>Database relationship explorer</h3>
                    <p>Select a table to see its documented connections. No live records are displayed.</p>
                </div>
            </header>
            <div className="portfolio-db-explorer__tables" role="group" aria-label="Published tables">
                {tables.map((name) => (
                    <button type="button" key={name} aria-pressed={table === name}
                        onClick={() => setChoice(name)}>{name}</button>
                ))}
            </div>
            {linked.length > 0 && <Diagram key={table} table={table} linked={linked} />}
            <div className="portfolio-db-explorer__result" aria-live="polite">
                <h4>Connections for {table}</h4>
                {linked.length ? (
                    <ul>{linked.map(edge => <li key={label(edge)}>{label(edge)}</li>)}</ul>
                ) : <p>No relationships are documented for this table.</p>}
            </div>
            {links.length > 0 && (
                <details>
                    <summary>Read all documented relationships</summary>
                    <ul>{links.map(edge => <li key={label(edge)}>{label(edge)}</li>)}</ul>
                </details>
            )}
        </div>
    );
}
