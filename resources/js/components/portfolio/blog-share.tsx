import { useState } from 'react';

import {
    Linkedin,
    MessageCircle,
    Link2,
    Check,
    Share2,
} from 'lucide-react';

interface BlogShareProps {
    title: string;
    slug: string;
}

/* =========================================
   ARTICLE SHARING
========================================= */

export default function BlogShare({
    title,
    slug,
}: BlogShareProps) {

    const [copied, setCopied] = useState(false);

    const [error, setError] = useState('');

    const getArticleUrl = () => {

        return new URL(
            `/blog/${slug}`,
            window.location.origin,
        ).href;
    };

    const shareLinkedIn = () => {

        const url = encodeURIComponent(
            getArticleUrl(),
        );

        window.open(
            `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
            '_blank',
            'noopener,noreferrer',
        );
    };

    const shareWhatsApp = () => {

        const message = encodeURIComponent(
            `${title}\n${getArticleUrl()}`,
        );

        window.open(
            `https://wa.me/?text=${message}`,
            '_blank',
            'noopener,noreferrer',
        );
    };

    const copyArticleLink = async () => {

        setError('');

        try {

            await navigator.clipboard.writeText(
                getArticleUrl(),
            );

            setCopied(true);

        } catch {

            setCopied(false);

            setError(
                'Unable to copy the link. Copy the URL from your browser address bar.',
            );
        }
    };

    return (
        <div className="blog-share">

            <h3>

                <Share2 size={19} />

                Share This Article

            </h3>

            <div className="blog-share-buttons">

                <button
                    type="button"
                    onClick={shareLinkedIn}
                    aria-label="Share article on LinkedIn"
                >

                    <Linkedin size={18} />

                    LinkedIn

                </button>

                <button
                    type="button"
                    onClick={shareWhatsApp}
                    aria-label="Share article on WhatsApp"
                >

                    <MessageCircle size={18} />

                    WhatsApp

                </button>

                <button
                    type="button"
                    onClick={copyArticleLink}
                >

                    {copied ? (
                        <Check size={18} />
                    ) : (
                        <Link2 size={18} />
                    )}

                    {copied ? 'Link Copied' : 'Copy Link'}

                </button>

            </div>

            <p
                className="sr-only"
                role="status"
            >
                {copied ? 'Article link copied' : ''}
            </p>

            {error && (

                <p role="alert">{error}</p>

            )}

        </div>
    );
}