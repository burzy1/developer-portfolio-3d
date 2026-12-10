import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
    ArrowUpRight,
    RotateCcw,
    Send,
    Sparkles,
    Volume2,
    VolumeX,
    X,
} from 'lucide-react';

import './assistant-source-constellation/constellation.css';

type Source = {
    title: string;
    url: string;
    type: string;
    technologies?: string | null;
};

type Answer = {
    answer: string;
    mode: 'local' | 'gemini' | 'conversation';
    sources: Source[];
    fallback_reason?: string | null;
    context?: string | null;
};

type Turn = {
    question: string;
    answer?: Answer;
    error?: string;
};

// Retained during Inertia navigation, never persisted to the server or browser disk.
let sessionTurns: Turn[] = [];
let sessionContext: string | null = null;

const consentKey = 'portfolio-ai-consent-v2';
const prompts = [
    'Which projects use Python?',
    'Which projects use React?',
    'Tell me about education',
    'Show all projects',
] as const;

function readConsent(): boolean {
    try {
        return typeof window !== 'undefined'
            && sessionStorage.getItem(consentKey) === 'yes';
    } catch {
        return false;
    }
}

export async function phase6Post<T>(url: string, body: object): Promise<T> {
    const token = document
        .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
        ?.content;

    const response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': token ?? '',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        if (response.status === 429) {
            throw new Error('Too many requests. Please try again later.');
        }

        if (response.status === 419) {
            throw new Error('Session expired. Refresh the page and try again.');
        }

        throw new Error('Request unsuccessful. Refresh and try again.');
    }

    return await response.json() as T;
}

function FormattedText({ text }: { text: string }) {
    // Render only plain text and a safe subset of Markdown; no HTML injection or model-authored links.
    return (
        <div className="space-y-2 break-words text-sm leading-relaxed">
            {text.split(/\n/).map((line, index) => {
                const bullet = /^\s*[-*]\s+/.test(line);
                const value = line
                    .replace(/^\s*[-*]\s+/, '')
                    .replace(/^#{1,6}\s+/, '');

                if (!value.trim()) {
                    return null;
                }

                return (
                    <p key={index} className={bullet ? 'pl-3' : ''}>
                        {bullet ? '• ' : ''}
                        {value
                            .split(/(\*\*[^*]+\*\*)/g)
                            .map((piece, pieceIndex) =>
                                piece.startsWith('**') && piece.endsWith('**')
                                    ? (
                                        <strong key={pieceIndex}>
                                            {piece.slice(2, -2)}
                                        </strong>
                                    )
                                    : piece,
                            )}
                    </p>
                );
            })}
        </div>
    );
}

export default function Phase6Assistant() {
    const [open, setOpen] = useState(false);
    const [question, setQuestion] = useState('');
    const [useAi, setUseAi] = useState(false);
    const [busy, setBusy] = useState(false);
    const [turns, setTurns] = useState<Turn[]>([]);
    const [speaking, setSpeaking] = useState(false);

    const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
    const pending = useRef(false);
    const bottom = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLTextAreaElement>(null);
    const launcher = useRef<HTMLButtonElement>(null);
    const alive = useRef(true);

    useEffect(() => {
        alive.current = true;
        setUseAi(readConsent());
        setTurns(sessionTurns);

        return () => {
            alive.current = false;
            if (speechRef.current) {
                window.speechSynthesis?.cancel();
            }
        };
    }, []);

    useEffect(() => {
        if (open) {
            bottom.current?.scrollIntoView({
                block: 'nearest',
                behavior: 'smooth',
            });
        }
    }, [open, turns, busy]);

    useEffect(() => {
        if (open) {
            input.current?.focus();
        }
    }, [open]);

    useEffect(() => {
        const launch = () => setOpen(true);

        window.addEventListener('portfolio:open-assistant', launch);
        return () => window.removeEventListener('portfolio:open-assistant', launch);
    }, []);

    function update(next: Turn[]) {
        sessionTurns = next;
        if (alive.current) {
            setTurns(next);
        }
    }

    function consent(checked: boolean) {
        setUseAi(checked);
        try {
            sessionStorage.setItem(consentKey, checked ? 'yes' : 'no');
        } catch {
            // Browser storage may be unavailable.
        }
    }

    function stopSpeech() {
        if (speechRef.current) {
            window.speechSynthesis?.cancel();
        }
        speechRef.current = null;
        setSpeaking(false);
    }

    function speak(text: string) {
        if (speaking) {
            stopSpeech();
            return;
        }

        if (!('speechSynthesis' in window) || !text) {
            return;
        }

        const utterance = new SpeechSynthesisUtterance(
            text.replace(/[*#`]/g, ''),
        );
        utterance.lang = 'en-US';
        utterance.onend = () => {
            speechRef.current = null;
            if (alive.current) {
                setSpeaking(false);
            }
        };
        utterance.onerror = utterance.onend;
        speechRef.current = utterance;
        setSpeaking(true);
        window.speechSynthesis.speak(utterance);
    }

    function close() {
        stopSpeech();
        setOpen(false);
        requestAnimationFrame(() => launcher.current?.focus());
    }

    async function ask(raw: string) {
        const q = raw.trim();
        if (pending.current || q.length < 2) {
            return;
        }

        stopSpeech();
        pending.current = true;
        setBusy(true);
        setQuestion('');

        const next: Turn[] = [
            ...sessionTurns.slice(-19),
            { question: q },
        ];
        update(next);

        try {
            const answer = await phase6Post<Answer>('/portfolio-tools/ask', {
                question: q,
                use_ai: useAi,
                previous_question: sessionContext,
            });

            if (!alive.current) {
                return;
            }

            if (answer.context) {
                sessionContext = answer.context;
            }

            update(next.map((turn, index) =>
                index === next.length - 1
                    ? { ...turn, answer }
                    : turn,
            ));
        } catch (error) {
            if (alive.current) {
                update(next.map((turn, index) =>
                    index === next.length - 1
                        ? {
                            ...turn,
                            error: error instanceof Error
                                ? error.message
                                : 'Unable to answer.',
                        }
                        : turn,
                ));
            }
        } finally {
            pending.current = false;
            if (alive.current) {
                setBusy(false);
                input.current?.focus();
            }
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        void ask(question);
    }

    const robotState = busy
        ? 'processing'
        : speaking
            ? 'speaking'
            : turns.at(-1)?.error
                ? 'error'
                : turns.at(-1)?.answer
                    ? 'answered'
                    : 'idle';

    return (
        <aside
            data-robot-state={robotState}
            className="cinematic-assistant fixed bottom-4 right-4 z-[60] max-w-[calc(100vw-2rem)] font-sans text-slate-900 dark:text-slate-100"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    close();
                }
            }}
        >
            {open ? (
                <section
                    aria-label="Portfolio AI assistant"
                    className="cinematic-chat flex w-[430px] max-w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
                    style={{
                        maxHeight: 'min(740px, calc(100dvh - 2rem))',
                    }}
                >
                    <header className="flex shrink-0 items-center gap-3 bg-indigo-700 p-4 text-white">
                        <img
                            src="/immersive/robot-mascot.webp"
                            alt=""
                            width={48}
                            height={48}
                            className="immersive-robot full-body-robot"
                        />
                        <div className="flex-1">
                            <strong>Burhan AI Assistant</strong>
                            <p className="text-xs text-indigo-100">
                                {busy
                                    ? 'Preparing answer…'
                                    : speaking
                                        ? 'Reading aloud…'
                                        : useAi
                                            ? 'Gemini enabled'
                                            : 'Local knowledge mode'}
                            </p>
                        </div>
                        <button
                            type="button"
                            title="New chat"
                            aria-label="New chat"
                            disabled={busy}
                            onClick={() => {
                                stopSpeech();
                                sessionContext = null;
                                update([]);
                                setQuestion('');
                                input.current?.focus();
                            }}
                            className="rounded-md p-2 hover:bg-indigo-600 disabled:opacity-40"
                        >
                            <RotateCcw size={19} />
                        </button>
                        <button
                            type="button"
                            title="Close"
                            aria-label="Close assistant"
                            onClick={close}
                            className="rounded-md p-2 hover:bg-indigo-600"
                        >
                            <X size={22} />
                        </button>
                    </header>

                    <div
                        role="log"
                        aria-label="Conversation"
                        aria-live="polite"
                        className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4"
                        style={{ minHeight: 140 }}
                    >
                        {!turns.length && (
                            <>
                                <div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
                                    <img
                                        className="assistant-welcome-robot"
                                        src="/immersive/robot-mascot.webp"
                                        alt=""
                                    />
                                    <p className="font-semibold">
                                        Hello! I’m Burhan’s portfolio assistant.
                                    </p>
                                    <p className="mt-2 text-sm">
                                        Explore his software projects, technology stacks,
                                        education and services.
                                    </p>
                                </div>
                                <div className="grid gap-2">
                                    {prompts.map((prompt) => (
                                        <button
                                            type="button"
                                            disabled={busy}
                                            key={prompt}
                                            onClick={() => void ask(prompt)}
                                            className="flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs hover:border-indigo-500"
                                        >
                                            <span>{prompt}</span>
                                            <ArrowUpRight size={15} />
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}

                        {turns.map((turn, turnIndex) => (
                            <div key={turnIndex} className="space-y-3">
                                <div className="ml-8 rounded-2xl rounded-tr-sm bg-indigo-700 px-4 py-3 text-sm text-white whitespace-pre-wrap break-words">
                                    {turn.question}
                                </div>

                                {turn.error && (
                                    <p className="rounded-xl border p-3 text-sm text-red-600 dark:text-red-300">
                                        {turn.error}
                                    </p>
                                )}

                                {turn.answer && (
                                    <div className="mr-3 space-y-3 rounded-2xl rounded-tl-sm bg-slate-100 p-4 dark:bg-slate-800">
                                        <p className="flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                                            <Sparkles size={14} />
                                            {turn.answer.mode === 'gemini'
                                                ? 'Gemini-generated answer'
                                                : turn.answer.mode === 'conversation'
                                                    ? 'Portfolio assistant'
                                                    : 'Local portfolio search'}
                                        </p>

                                        {turn.answer.fallback_reason && (
                                            <p className="text-xs opacity-80">
                                                Local fallback:{' '}
                                                {turn.answer.fallback_reason.replace(/_/g, ' ')}.
                                            </p>
                                        )}

                                        <FormattedText text={turn.answer.answer} />

                                        {typeof window !== 'undefined'
                                            && 'speechSynthesis' in window && (
                                                <button
                                                    type="button"
                                                    className="assistant-speech"
                                                    aria-label={speaking
                                                        ? 'Stop reading'
                                                        : 'Read answer aloud'}
                                                    onClick={() =>
                                                        speak(turn.answer!.answer)}
                                                >
                                                    {speaking
                                                        ? <VolumeX size={17} />
                                                        : <Volume2 size={17} />}
                                                    {' '}
                                                    {speaking ? 'Stop audio' : 'Read aloud'}
                                                </button>
                                            )}

                                        {turn.answer.sources.length > 0 && (
                                            <div className="portfolio-source-constellation border-t pt-3">
                                                <p className="text-xs font-semibold opacity-80">
                                                    Published sources
                                                </p>
                                                {turn.answer.sources.map((source, sourceIndex) => (
                                                    <a
                                                        key={sourceIndex}
                                                        href={source.url}
                                                        className="block rounded-lg border bg-white p-2.5 text-xs hover:border-indigo-500 dark:bg-slate-900"
                                                    >
                                                        <span className="flex items-start justify-between gap-2">
                                                            <strong>{source.title}</strong>
                                                            <ArrowUpRight
                                                                size={14}
                                                                className="shrink-0"
                                                            />
                                                        </span>
                                                        <span className="mt-1 block opacity-75">
                                                            {source.type === 'project'
                                                                ? source.technologies
                                                                    ?.split(',')
                                                                    .slice(0, 4)
                                                                    .join(' · ')
                                                                || 'Project case study'
                                                                : source.type}
                                                        </span>
                                                    </a>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        {busy && (
                            <div className="flex items-center gap-2 text-xs">
                                <span className="animate-pulse rounded-full bg-indigo-500 p-1" />
                                <span className="animate-pulse rounded-full bg-indigo-500 p-1" />
                                <span className="animate-pulse rounded-full bg-indigo-500 p-1" />
                                {useAi
                                    ? 'Preparing an answer…'
                                    : 'Searching published information…'}
                            </div>
                        )}
                        <div ref={bottom} />
                    </div>

                    <form
                        onSubmit={submit}
                        className="shrink-0 space-y-2 border-t border-slate-200 p-3 dark:border-slate-700"
                    >
                        <label className="flex items-start gap-2 text-xs leading-relaxed">
                            <input
                                type="checkbox"
                                className="mt-0.5 accent-indigo-600"
                                checked={useAi}
                                disabled={busy}
                                onChange={(event) => consent(event.target.checked)}
                            />
                            <span>
                                Enable Gemini for this tab. Your question, relevant follow-up
                                context and matching public facts are sent to Google. Do not
                                enter private information.
                            </span>
                        </label>

                        <div className="flex items-end gap-2">
                            <textarea
                                aria-label="Question"
                                ref={input}
                                value={question}
                                onChange={(event) => setQuestion(event.target.value)}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === 'Enter'
                                        && !event.shiftKey
                                        && !event.nativeEvent.isComposing
                                    ) {
                                        event.preventDefault();
                                        void ask(question);
                                    }
                                }}
                                maxLength={500}
                                rows={2}
                                className="min-w-0 flex-1 resize-none rounded-xl border bg-transparent p-3 text-sm"
                                placeholder="Ask about Burhan…"
                            />
                            <button
                                type="submit"
                                aria-label="Send question"
                                disabled={busy || question.trim().length < 2}
                                className="rounded-xl bg-indigo-700 p-3 text-white disabled:opacity-40"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                        <p className="text-[11px] opacity-75">
                            Enter to send · Shift+Enter for new line · New chat clears messages
                        </p>
                    </form>
                </section>
            ) : (
                <button
                    type="button"
                    ref={launcher}
                    onClick={() => setOpen(true)}
                    aria-label="Open Burhan AI assistant"
                    className="immersive-ai-launcher mascot-launcher"
                >
                    <img
                        src="/immersive/robot-mascot.webp"
                        alt=""
                        width={48}
                        height={48}
                        className="immersive-robot full-body-robot"
                    />
                    <span className="mascot-label">
                        <span className="mascot-dot" />
                        {' '}Ask Burhan AI
                    </span>
                </button>
            )}
        </aside>
    );
}
