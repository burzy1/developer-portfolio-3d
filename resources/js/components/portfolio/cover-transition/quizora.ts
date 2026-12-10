import { useCallback, useSyncExternalStore } from 'react';
import './quizora.css';

const slugs = new Set(['advanced-javascript-quiz-app','quizora-ai','quizora','quizora-ai-intelligent-learning-assessment']);
const media = '(min-width: 701px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
let running: ViewTransition | null = null;

export function isQuizoraCover(slug: string, image: string | null, title?: string) {
    return Boolean(image) && (slugs.has(slug) || /^quizora\b/i.test(title?.trim() ?? ''));
}

function enabled() {
    return typeof window !== 'undefined' && typeof document.startViewTransition === 'function'
        && window.matchMedia(media).matches && document.documentElement.dataset.portfolioMotion !== 'reduced';
}

export function useQuizoraCover(eligible: boolean) {
    const subscribe = useCallback((notify: () => void) => {
        if (!eligible || typeof window === 'undefined') return () => {};
        const preference = window.matchMedia(media);
        const observer = new MutationObserver(notify);
        observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-portfolio-motion']});
        preference.addEventListener('change',notify);
        return () => { observer.disconnect(); preference.removeEventListener('change',notify); };
    },[eligible]);
    const snapshot=useCallback(()=>eligible&&enabled(),[eligible]);
    return useSyncExternalStore(subscribe,snapshot,()=>false);
}

export function handleQuizoraTransition(transition: ViewTransition) {
    if (!enabled()) {
        transition.skipTransition();
        return;
    }
    running = transition;
    const root = document.documentElement;
    root.dataset.quizoraCoverTransition = 'active';
    const setting = window.matchMedia(media);
    const skip = () => { if (!enabled()) transition.skipTransition(); };
    const observer = new MutationObserver(skip);
    observer.observe(root,{attributes:true,attributeFilter:['data-portfolio-motion']});
    setting.addEventListener('change',skip);
    const end = () => {
        observer.disconnect();
        setting.removeEventListener('change',skip);
        if (running === transition) {
            running = null;
            delete root.dataset.quizoraCoverTransition;
        }
    };
    void transition.finished.then(end,end);
}
