import { Activity } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import './preferences.css';

type Preference = 'system' | 'reduced';
const key = 'portfolio-motion-preference-v1';

const choices: Array<{ value: Preference; title: string; detail: string }> = [
    { value: 'system', title: 'Follow device', detail: 'Use your operating system setting.' },
    { value: 'reduced', title: 'Reduced', detail: 'Keep supported transitions still.' },
];

function readPreference(): Preference {
    if (typeof window === 'undefined') return 'system';

    try {
        const value = localStorage.getItem(key);
        if (value === 'reduced') return value;
    } catch {
        // This preference is optional when browser storage is unavailable.
    }

    return 'system';
}

export default function PortfolioMotionPreference() {
    const [preference, setPreference] = useState<Preference>('system');
    const [deviceReduced, setDeviceReduced] = useState(false);
    const [ready, setReady] = useState(false);
    const panel = useRef<HTMLDetailsElement>(null);
    const toggle = useRef<HTMLElement>(null);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setDeviceReduced(media.matches);
        const syncStorage = (event: StorageEvent) => {
            if (event.key === key || event.key === null) setPreference(readPreference());
        };
        sync();
        setPreference(readPreference());
        setReady(true);
        media.addEventListener('change', sync);
        window.addEventListener('storage', syncStorage);
        return () => {
            media.removeEventListener('change', sync);
            window.removeEventListener('storage', syncStorage);
        };
    }, []);

    const reduce = deviceReduced || preference === 'reduced';

    useEffect(() => {
        if (!ready) return;
        const root = document.documentElement;
        root.dataset.portfolioMotion = reduce ? 'reduced' : 'standard';
        return () => { delete root.dataset.portfolioMotion; };
    }, [ready, reduce]);

    useEffect(() => {
        const closeOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !panel.current?.contains(event.target) && panel.current) {
                panel.current.open = false;
            }
        };
        document.addEventListener('pointerdown', closeOutside);
        return () => document.removeEventListener('pointerdown', closeOutside);
    }, []);

    function apply(value: Preference) {
        setPreference(value);
        try {
            localStorage.setItem(key, value);
        } catch {
            // Keep the setting for this visit.
        }
    }

    return (
        <details
            ref={panel}
            className="portfolio-motion-settings"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && panel.current?.open) {
                    event.preventDefault();
                    panel.current.open = false;
                    toggle.current?.focus();
                }
            }}
        >
            <summary ref={toggle} className="portfolio-icon-button" aria-label="Motion settings" title="Motion settings">
                <Activity size={18} aria-hidden="true" />
            </summary>
            <div className="portfolio-motion-settings-panel">
                <fieldset>
                    <legend>Motion settings</legend>
                    {choices.map(({ value, title, detail }) => (
                        <label key={value}>
                            <input type="radio" name="portfolio-motion-setting" value={value} checked={preference === value}
                                onChange={() => apply(value)} />
                            <span><strong>{title}</strong><small>{detail}</small></span>
                        </label>
                    ))}
                </fieldset>
                <div className="portfolio-motion-settings-demo" aria-hidden="true"><span key={preference} /></div>
                <p className="portfolio-motion-settings-note">Effective: {reduce ? 'reduced motion' : 'standard motion'}</p>
            </div>
        </details>
    );
}
