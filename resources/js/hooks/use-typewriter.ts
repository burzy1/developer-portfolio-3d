import { useEffect, useState } from 'react';

interface TypewriterOptions {
    typingSpeed?: number;
    deletingSpeed?: number;
    pauseDuration?: number;
}

export function useTypewriter(
    words: readonly string[],
    options: TypewriterOptions = {},
): string {
    const {
        typingSpeed = 85,
        deletingSpeed = 45,
        pauseDuration = 1800,
    } = options;

    const [text, setText] = useState('');
    const [wordIndex, setWordIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (words.length === 0) {
            return;
        }

        const currentWord =
            words[wordIndex % words.length];

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (reduceMotion) {
            setText(words[0]);
            return;
        }

        let delay = isDeleting
            ? deletingSpeed
            : typingSpeed;

        if (!isDeleting && text === currentWord) {
            delay = pauseDuration;
        }

        const timer = window.setTimeout(() => {
            if (!isDeleting && text === currentWord) {
                setIsDeleting(true);
                return;
            }

            if (isDeleting && text === '') {
                setIsDeleting(false);

                setWordIndex(
                    (previous) =>
                        (previous + 1) % words.length,
                );

                return;
            }

            setText(
                currentWord.substring(
                    0,
                    text.length + (isDeleting ? -1 : 1),
                ),
            );
        }, delay);

        return () => window.clearTimeout(timer);
    }, [
        text,
        wordIndex,
        isDeleting,
        words,
        typingSpeed,
        deletingSpeed,
        pauseDuration,
    ]);

    return text;
}