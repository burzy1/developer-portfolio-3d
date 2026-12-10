import { Link } from '@inertiajs/react';
import { useId, useState } from 'react';
import usePortfolioContent from '@/hooks/use-portfolio-content';

export function ServiceHandoff() {
    const { services } = usePortfolioContent();
    const published = services.filter((service) => !service.isPlaceholder && service.slug);
    const [selected, setSelected] = useState('');
    const serviceId = useId();
    const current = published.find((service) => service.slug === selected);

    if (published.length === 0) {
        return <p className="n10-muted">No published services are available for an inquiry.</p>;
    }

    return (
        <>
            <p className="n10-muted">Choose a published service to preview your inquiry. Nothing is sent until you submit the Contact form.</p>
            <div className="n10-controls">
                <label htmlFor={serviceId}>Choose a service</label>
                <select id={serviceId} value={current?.slug ?? ''} onChange={(event) => setSelected(event.currentTarget.value)}>
                    <option value="">Select a service</option>
                    {published.map((service) => <option key={service.slug} value={service.slug}>{service.title}</option>)}
                </select>
            </div>
            <div aria-live="polite">
                {current && (
                    <div key={current.slug} className="n10-card n10-depth">
                        <p className="n10-eyebrow">Inquiry preview</p>
                        <h3>{current.title}</h3>
                        {current.shortDescription && <p>{current.shortDescription}</p>}
                        <Link className="n10-button" href={`/contact?service=${encodeURIComponent(current.slug)}#contact-form`}>Continue to Contact</Link>
                    </div>
                )}
            </div>
        </>
    );
}
