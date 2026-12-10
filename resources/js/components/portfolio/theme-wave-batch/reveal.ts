import './reveal.css';

let clearWave: (() => void) | undefined;

export function showPortfolioThemeWave(button: HTMLButtonElement) {
    clearWave?.();
    const root = document.documentElement;
    if (root.dataset.portfolioMotion === 'reduced' ||
        window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;

    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const wave = document.createElement('div');
    wave.className = 'portfolio-theme-wave-effect';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.setProperty('--portfolio-wave-x', `${x}px`);
    wave.style.setProperty('--portfolio-wave-y', `${y}px`);
    wave.style.setProperty('--portfolio-wave-radius', `${Math.ceil(radius)}px`);

    const dispose = () => {
        window.clearTimeout(timer);
        wave.remove();
        if (clearWave === dispose) clearWave = undefined;
    };
    const timer = window.setTimeout(dispose, 650);
    clearWave = dispose;
    wave.addEventListener('animationend', dispose, { once: true });
    document.body.appendChild(wave);
}
