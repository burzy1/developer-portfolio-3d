import type {
    PortfolioBlogPost,
} from '@/types/portfolio';

/* =========================================
   CALCULATE ARTICLE READING TIME
========================================= */

export function getBlogReadingTime(
    post: PortfolioBlogPost,
): number | null {

    const content = post.content
        .flatMap((section) => [
            section.heading,
            ...section.paragraphs,
            section.code ?? '',
        ])
        .join(' ')
        .trim();

    if (!content) {
        return null;
    }

    const wordCount =
        content.split(/\s+/).length;

    return Math.max(
        1,
        Math.ceil(wordCount / 200),
    );
}

/* =========================================
   FORMAT PUBLICATION DATE
========================================= */

export function formatBlogDate(
    date: string | null,
): string | null {

    if (!date) {
        return null;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return null;
    }

    const parsedDate =
        new Date(`${date}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return null;
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(parsedDate);
}

/* =========================================
   CHECK ARTICLE READABILITY
========================================= */

export function canReadBlogPost(
    post: PortfolioBlogPost,
): boolean {

    if (post.content.length === 0) {
        return false;
    }

    const isPublished =
        post.status === 'published' &&
        !post.isPlaceholder;

    const isDevelopmentPreview =
        import.meta.env.DEV &&
        post.status === 'draft' &&
        post.isPlaceholder;

    return isPublished || isDevelopmentPreview;
}

/* =========================================
   ARTICLE SECTION IDENTIFIER
========================================= */

export function getBlogSectionId(
    id: number,
): string {

    return `article-section-${id}`;
}