import './contact-path.css';

export default function ContactPath() {
    const path = 'M3 17h23l10-9h37l10 9h34';
    return (
        <svg
            aria-hidden="true"
            focusable="false"
            className="portfolio-contact-path"
            viewBox="0 0 120 30"
        >
            <path className="portfolio-contact-path__track" d={path} />
            <path className="portfolio-contact-path__light" d={path} pathLength="1" />
            <circle className="portfolio-contact-path__terminal" cx="3" cy="17" r="2.3" />
            <circle className="portfolio-contact-path__terminal" cx="117" cy="17" r="2.3" />
        </svg>
    );
}
