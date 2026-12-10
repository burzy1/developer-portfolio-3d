export function nearScene(element: HTMLElement, start: () => void) {
    if (typeof IntersectionObserver === 'undefined') {
        start();
        return () => {};
    }
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        start();
    }, { rootMargin: '140px' });
    observer.observe(element);
    return () => observer.disconnect();
}

export function sceneBudget(element: HTMLElement, draw: (seconds: number) => void, animate: () => boolean) {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = typeof IntersectionObserver === 'undefined';
    let pending = 0;
    let last: number | null = null;
    let stopped = false;
    let disposed = false;
    const stop = () => {
        if (pending) cancelAnimationFrame(pending);
        pending = 0;
        last = null;
    };
    const request = () => {
        if (disposed || stopped || !visible || document.hidden || pending) return;
        pending = requestAnimationFrame((now) => {
            pending = 0;
            if (stopped || !visible || document.hidden) return;
            const elapsed = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
            last = now;
            try {
                draw(elapsed);
            } catch {
                stopped = true;
                stop();
                return;
            }
            if (animate()) request();
            else last = null;
        });
    };
    const visibility = () => {
        if (!visible || document.hidden) stop();
        else request();
    };
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting && entry.intersectionRatio > 0);
        visibility();
    }, { threshold: 0 }) : null;
    observer?.observe(element);
    const settings = typeof MutationObserver !== 'undefined' ? new MutationObserver(request) : null;
    settings?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-portfolio-motion'] });
    document.addEventListener('visibilitychange', visibility);
    preference.addEventListener('change', request);
    request();
    return {
        request,
        halt() { stopped = true; stop(); },
        dispose() {
            disposed = true;
            stop();
            observer?.disconnect();
            settings?.disconnect();
            document.removeEventListener('visibilitychange', visibility);
            preference.removeEventListener('change', request);
        },
    };
}

export const isReducedScene = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.portfolioMotion === 'reduced';
