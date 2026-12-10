import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export type LegalDocument = {
    title: string;
    description: string;
    sections: { id: string; heading: string; body: string }[];
};

export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-28 space-y-3">
            <h2 id={`${id}-heading`} className="text-xl font-semibold sm:text-2xl">{title}</h2>
            <div className="space-y-3 leading-relaxed text-[var(--portfolio-text-secondary)]">{children}</div>
        </section>
    );
}

export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
    return <Link href={href} className="font-medium text-[var(--portfolio-text)] underline underline-offset-4 hover:no-underline">{children}</Link>;
}

export default function LegalPage({ title, description, children }: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <article className="portfolio-container !max-w-3xl py-12 text-[var(--portfolio-text)] sm:py-16">
            <Head title={title}>
                <meta name="description" content={description} />
            </Head>
            <header className="mb-9 space-y-4 border-b border-[var(--portfolio-border)] pb-7">
                <p className="text-xs font-semibold tracking-widest text-[var(--portfolio-text-secondary)]">BURHAN AHMAD · PORTFOLIO</p>
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
                <p className="text-lg leading-relaxed text-[var(--portfolio-text-secondary)]">{description}</p>
            </header>
            <div className="space-y-8">{children}</div>
        </article>
    );
}
