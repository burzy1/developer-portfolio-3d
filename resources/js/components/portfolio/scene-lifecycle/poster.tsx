import './scene-lifecycle.css';

export default function ScenePoster({ label }: { label: string }) {
    return (
        <div className="managed-scene-poster" aria-hidden="true">
            <svg viewBox="0 0 240 136" focusable="false">
                <ellipse cx="120" cy="105" rx="94" ry="23" fill="none" stroke="currentColor" opacity=".55" />
                <path d="m120 20 52 27v48l-52 26-52-26V47z M68 47l52 27 52-27 M120 74v47 M68 70l52 28 52-28"
                    fill="none" stroke="currentColor" strokeLinejoin="round" />
                <path d="M30 89h34m110 0h34M120 10v10" fill="none" stroke="currentColor" strokeDasharray="2 5" />
            </svg>
            <span>{label}</span>
        </div>
    );
}
