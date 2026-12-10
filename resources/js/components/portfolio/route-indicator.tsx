import { useEffect, useRef, type RefObject } from 'react';
import './route-indicator.css';

export default function RouteIndicator({ parent, path }: { parent: RefObject<HTMLDivElement | null>; path: string }) {
    const marker = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const host = parent.current;
        const underline = marker.current;
        if (!host || !underline) return;

        const desktops = host.querySelector<HTMLElement>('.portfolio-desktop-nav');
        if (!desktops) return;
        const target = host.querySelector<HTMLElement>(
            '.portfolio-desktop-nav .portfolio-nav-link.portfolio-nav-active, .portfolio-nav-contact[aria-current="page"]',
        );
        const layout = () => {
            if (!target || !desktops.getClientRects().length || !target.getClientRects().length) {
                delete host.dataset.routeIndicator;
                return;
            }
            const origin = host.getBoundingClientRect();
            const item = target.getBoundingClientRect();
            underline.style.setProperty('--route-x', `${item.left - origin.left + item.width * .1}px`);
            underline.style.setProperty('--route-y', `${item.bottom - origin.top - 1}px`);
            underline.style.setProperty('--route-scale', String(item.width * .8));
            host.dataset.routeIndicator = 'ready';
        };
        layout();

        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
        observer?.observe(host);
        observer?.observe(desktops);
        host.querySelectorAll('.portfolio-desktop-nav .portfolio-nav-link, .portfolio-nav-contact').forEach((link) => observer?.observe(link));
        window.addEventListener('resize', layout);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', layout);
        };
    }, [parent, path]);

    return <span className="portfolio-active-route-track" ref={marker} aria-hidden="true" />;
}
