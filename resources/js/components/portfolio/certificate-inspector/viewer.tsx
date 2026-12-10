import { ExternalLink, ImageOff, Minus, Plus, Scan } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';

import type { PortfolioCertification } from '@/types/portfolio';

import './viewer.css';

type Zoom = 100 | 150 | 200;

function issuerLink(value: string | null) {
    if (!value) return null;
    try {
        const url = new URL(value);
        return (url.protocol === 'https:' || url.protocol === 'http:') &&
            !url.username && !url.password ? url.href : null;
    } catch {
        return null;
    }
}

export default function CertificateInspector({
    certification,
    dialogRef,
}: {
    certification: PortfolioCertification;
    dialogRef: RefObject<HTMLDialogElement | null>;
}) {
    const [zoom, setZoom] = useState<Zoom>(100);
    const [failedImage, setFailedImage] = useState<string | null>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const center = useRef({ x: 0.5, y: 0.5 });
    const help = useId();
    const image = certification.image;
    const canZoom = Boolean(image && image !== failedImage);
    const verifyUrl = issuerLink(certification.credentialUrl);

    useEffect(() => {
        const dialog = dialogRef.current;
        const reset = () => {
            center.current = { x: 0.5, y: 0.5 };
            setZoom(100);
        };
        dialog?.addEventListener('close', reset);
        return () => dialog?.removeEventListener('close', reset);
    }, [dialogRef]);

    useLayoutEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;
        viewport.scrollLeft = center.current.x * viewport.scrollWidth - viewport.clientWidth / 2;
        viewport.scrollTop = center.current.y * viewport.scrollHeight - viewport.clientHeight / 2;
    }, [zoom]);

    const changeZoom = (next: Zoom) => {
        const viewport = viewportRef.current;
        if (!viewport || !canZoom || next === zoom) return;
        center.current = {
            x: (viewport.scrollLeft + viewport.clientWidth / 2) / Math.max(1, viewport.scrollWidth),
            y: (viewport.scrollTop + viewport.clientHeight / 2) / Math.max(1, viewport.scrollHeight),
        };
        setZoom(next);
    };

    const pan = (event: KeyboardEvent<HTMLDivElement>) => {
        if (zoom === 100 || event.altKey || event.ctrlKey || event.metaKey) return;
        const direction = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0],
            ArrowUp: [0, -1], ArrowDown: [0, 1],
        }[event.key];
        if (!direction) return;
        event.preventDefault();
        event.currentTarget.scrollBy(direction[0] * 48, direction[1] * 48);
    };

    return (
        <div className="portfolio-cert-inspector">
            <div className="portfolio-cert-inspector__media">
                {canZoom && image ? (
                    <>
                        <div
                            className="portfolio-cert-inspector__viewport"
                            ref={viewportRef}
                            tabIndex={0}
                            role="region"
                            aria-label="Certificate image preview"
                            aria-describedby={help}
                            onKeyDown={pan}
                        >
                            <div className="portfolio-cert-inspector__canvas" style={{ width: `${zoom}%`, height: `${zoom}%` }}>
                                <div className="portfolio-cert-inspector__document">
                                    <img
                                        key={image}
                                        src={image}
                                        alt={`${certification.title} certificate from ${certification.issuer}`}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        onError={() => {
                                            setFailedImage(image);
                                            setZoom(100);
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="portfolio-cert-inspector__tools" role="group" aria-label="Certificate zoom">
                            <button type="button" aria-label="Zoom out" aria-disabled={zoom === 100}
                                onClick={() => changeZoom(zoom === 200 ? 150 : 100)}>
                                <Minus size={16} aria-hidden="true" />
                            </button>
                            <output aria-live="polite" aria-label="Zoom level">{zoom}%</output>
                            <button type="button" aria-label="Zoom in" aria-disabled={zoom === 200}
                                onClick={() => changeZoom(zoom === 100 ? 150 : 200)}>
                                <Plus size={16} aria-hidden="true" />
                            </button>
                            <button type="button" onClick={() => changeZoom(100)}>
                                <Scan size={15} aria-hidden="true" /> Fit image
                            </button>
                        </div>
                        <p className="portfolio-cert-inspector__hint" id={help}>
                            {zoom === 100
                                ? 'Zoom in to read the small print.'
                                : 'Swipe or scroll to move around. With the image focused, use the arrow keys.'}
                        </p>
                    </>
                ) : (
                    <div className="portfolio-cert-inspector__empty" role="status">
                        <ImageOff size={26} aria-hidden="true" />
                        The image could not be loaded.
                    </div>
                )}
            </div>
            <aside className="portfolio-cert-inspector__details" aria-label="Credential details">
                <h4>Credential details</h4>
                <dl>
                    <dt>Issuer</dt>
                    <dd>{certification.issuer}</dd>
                    {certification.credentialId && (
                        <>
                            <dt>Credential ID</dt>
                            <dd className="portfolio-cert-inspector__id">{certification.credentialId}</dd>
                        </>
                    )}
                </dl>
                {verifyUrl && !certification.isPlaceholder && (
                    <a href={verifyUrl} target="_blank" rel="noopener noreferrer">
                        Verify Credential <ExternalLink size={15} aria-hidden="true" />
                    </a>
                )}
            </aside>
        </div>
    );
}
