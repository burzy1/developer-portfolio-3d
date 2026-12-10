import './scene-motion.css';

export const PORTAL_DURATION = 620;
const motionQuery = '(min-width: 761px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)';

let sceneMotion: MediaQueryList | undefined;

export function canUseSceneMotion() {
    sceneMotion ??= window.matchMedia(motionQuery);
    return sceneMotion.matches &&
        document.documentElement.dataset.portfolioMotion !== 'reduced';
}

export function canUsePortalMotion() {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        document.documentElement.dataset.portfolioMotion !== 'reduced';
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function homeCameraTarget(top: number, sceneHeight: number, viewportHeight: number) {
    if (viewportHeight <= 0) return 0;
    const phase = clamp((viewportHeight * 0.88 - (top + sceneHeight * 0.25)) / (viewportHeight * 0.68));
    return 0.72 * phase * phase * (3 - 2 * phase);
}

export function easeHomeCamera(current: number, target: number, delta: number) {
    return current + (target - current) * (1 - Math.exp(-Math.max(0, delta) * 9));
}
