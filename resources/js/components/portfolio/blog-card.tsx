import { Link } from '@inertiajs/react';

import {
    Globe,
    Layers3,
    BrainCircuit,
    Database,
    Smartphone,
    GitBranch,
    BookOpen,
    CalendarDays,
    Clock,
    UserRound,
    ArrowUpRight,
    Star,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    PortfolioBlogPost,
    BlogCategory,
} from '@/types/portfolio';

import {
    blogCategories,
} from '@/config/portfolio-blog';

import {
    getBlogReadingTime,
    canReadBlogPost,
    formatBlogDate,
} from '@/utils/portfolio/blog';

/* =========================================
   BLOG CARD PROPS
========================================= */

interface BlogCardProps {
    post: PortfolioBlogPost;

    featuredLayout?: boolean;
}

/* =========================================
   BLOG CATEGORY ICONS
========================================= */

const categoryIcons:
    Record<BlogCategory, LucideIcon> = {

    web: Globe,

    'software-engineering': Layers3,

    ai: BrainCircuit,

    database: Database,

    mobile: Smartphone,

    tools: GitBranch,

    other: BookOpen,
};

/* =========================================
   REUSABLE BLOG CARD
========================================= */

export default function BlogCard({
    post,
    featuredLayout = false,
}: BlogCardProps) {

    const Icon = categoryIcons[post.category];

    const categoryLabel = blogCategories.find(
        (category) =>
            category.value === post.category,
    )?.label;

    const readingTime =
        getBlogReadingTime(post);

    const publicationDate =
        formatBlogDate(post.publishedAt);

    const canRead = canReadBlogPost(post);

    return (
        <article
            className={`blog-card ${
                featuredLayout
                    ? 'blog-card-featured-layout'
                    : ''
            }`}
        >

            {/* ARTICLE COVER */}

            <div className="blog-card-cover">

                {post.coverImage ? (

                    <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                    />

                ) : (

                    <div className="blog-cover-placeholder">

                        <Icon
                            size={65}
                            strokeWidth={1.3}
                            aria-hidden="true"
                        />

                    </div>

                )}

                {post.featured && (

                    <span className="blog-featured-badge">

                        <Star size={13} />

                        Featured

                    </span>

                )}

            </div>

            {/* ARTICLE CONTENT */}

            <div className="blog-card-content">

                <div className="blog-card-meta">

                    <span className="blog-category">

                        {categoryLabel}

                    </span>

                    {post.isPlaceholder && (

                        <span className="blog-sample-label">

                            Sample Article

                        </span>

                    )}

                </div>

                <h3>{post.title}</h3>

                <p className="blog-excerpt">

                    {post.excerpt}

                </p>

                {/* ARTICLE INFORMATION */}

                <div className="blog-information">

                    <span>

                        <UserRound size={15} />

                        {post.author}

                    </span>

                    {publicationDate && (

                        <span>

                            <CalendarDays size={15} />

                            {publicationDate}

                        </span>

                    )}

                    {readingTime !== null && (

                        <span>

                            <Clock size={15} />

                            {readingTime} min read

                        </span>

                    )}

                </div>

                {/* TECHNOLOGY TAGS */}

                <div className="blog-tags">

                    {post.tags.map((tag) => (

                        <span key={tag}>

                            {tag}

                        </span>

                    ))}

                </div>

                {/* ARTICLE ACTION */}

<div className="blog-card-footer">

    {canRead ? (

        <Link
            href={`/blog/${post.slug}`}
            className="blog-read-link"
        >

            {post.isPlaceholder
                ? 'Preview Article'
                : 'Read Article'}

            <ArrowUpRight size={18} />

        </Link>

    ) : (

        <span className="blog-coming-soon">

            <BookOpen size={16} />

            Full Article Coming Soon

        </span>

    )}

</div>

            </div>

        </article>
    );
}