import { useEffect, useRef, useState } from 'react';

import {
    Copy,
    Check,
    Code2,
} from 'lucide-react';

interface BlogCodeBlockProps {
    code: string;
    language?: string;
}

/* =========================================
   REUSABLE ARTICLE CODE BLOCK
========================================= */

export default function BlogCodeBlock({
    code,
    language = 'Code',
}: BlogCodeBlockProps) {

    const [copied, setCopied] = useState(false);

    const [error, setError] = useState('');

    const timeoutRef =
        useRef<number | null>(null);

    useEffect(() => {

        return () => {

            if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
            }
        };

    }, []);

    const copyCode = async () => {

        setError('');

        try {

            await navigator.clipboard.writeText(code);

            setCopied(true);

            if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = window.setTimeout(() => {

                setCopied(false);

                timeoutRef.current = null;

            }, 2000);

        } catch {

            setCopied(false);

            setError(
                'Unable to copy automatically. Please select and copy the code manually.',
            );
        }
    };

    return (
        <div className="blog-code-block">

            <div className="blog-code-header">

                <span>

                    <Code2 size={16} />

                    {language}

                </span>

                <button
                    type="button"
                    onClick={copyCode}
                    aria-label="Copy code snippet"
                >

                    {copied ? (
                        <Check size={16} />
                    ) : (
                        <Copy size={16} />
                    )}

                    {copied ? 'Copied!' : 'Copy'}

                </button>

            </div>

            <pre>

                <code>{code}</code>

            </pre>

            <span
                className="sr-only"
                role="status"
            >
                {copied ? 'Code copied' : ''}
            </span>

            {error && (

                <p
                    className="blog-code-error"
                    role="alert"
                >
                    {error}
                </p>

            )}

        </div>
    );
}