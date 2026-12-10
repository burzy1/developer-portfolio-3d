import PortfolioBlogRequestFlow from '@/components/portfolio/blog-request-flow/request-flow';
import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Head, Link } from '@inertiajs/react';

import { useRef } from 'react';

import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Clock,
    UserRound,
    BookOpen,
    FileQuestion,
    Code2,
} from 'lucide-react';

import Breadcrumb from
    '@/components/portfolio/breadcrumb';

import BlogCodeBlock from
    '@/components/portfolio/blog-code-block';

import BlogTableOfContents from
    '@/components/portfolio/blog-table-of-contents';

import BlogShare from
    '@/components/portfolio/blog-share';

import BlogAuthor from
    '@/components/portfolio/blog-author';

import RelatedArticles from
    '@/components/portfolio/related-articles';

import ProfessionalConnections from
    '@/components/portfolio/professional-connections';

import useReadingProgress from
    '@/hooks/use-reading-progress';

import { blogCategories } from '@/config/portfolio-blog';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';

import {
    getBlogReadingTime,
    formatBlogDate,
    canReadBlogPost,
    getBlogSectionId,
} from '@/utils/portfolio/blog';

import type {
    PortfolioBlogPost,
} from '@/types/portfolio';

/* =========================================
   PAGE PROPS
========================================= */

interface BlogDetailsProps {
    slug: string;
    post: PortfolioBlogPost;
}

/* =========================================
   BLOG ARTICLE CONTENT
========================================= */

function BlogArticle({
    post,
}: {
    post: PortfolioBlogPost;
}) {

    const { blogPosts: visibleBlogPosts } = usePortfolioContent();

    const articleRef =
        useRef<HTMLElement | null>(null);

    const readingProgress =
        useReadingProgress(articleRef);

    const readingTime =
        getBlogReadingTime(post);

    const publicationDate =
        formatBlogDate(post.publishedAt);

    const updatedDate =
        formatBlogDate(post.updatedAt);

    const categoryLabel = blogCategories.find(
        (category) =>
            category.value === post.category,
    )?.label ?? 'Technical Article';

    /* =====================================
       RELATED PROJECTS
    ===================================== */
    const { projects: portfolioProjects } =
    usePortfolioProjects();

    const relatedProjects = portfolioProjects.filter(
        (project) =>
            !project.isPlaceholder &&
            post.relatedProjectSlugs.includes(
                project.slug,
            ),
    );

    /* =====================================
       PREVIOUS AND NEXT ARTICLES
    ===================================== */

    const readablePosts = visibleBlogPosts
        .filter(canReadBlogPost)
        .sort((a, b) =>

            (b.publishedAt ?? '').localeCompare(
                a.publishedAt ?? '',
            ) || a.id - b.id,

        );

    const currentIndex =
        readablePosts.findIndex(
            (article) => article.id === post.id,
        );

    const previousArticle =
        currentIndex > 0
            ? readablePosts[currentIndex - 1]
            : null;

    const nextArticle =
        currentIndex >= 0
            ? readablePosts[currentIndex + 1] ?? null
            : null;

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title={post.title}>

                <meta
                    head-key="description"
                    name="description"
                    content={post.excerpt}
                />

                <meta
                    head-key="og-title"
                    property="og:title"
                    content={post.title}
                />

                <meta
                    head-key="og-description"
                    property="og:description"
                    content={post.excerpt}
                />

                <meta
                    head-key="og-type"
                    property="og:type"
                    content="article"
                />

                {post.isPlaceholder && (

                    <meta
                        head-key="robots"
                        name="robots"
                        content="noindex, nofollow"
                    />

                )}

            </Head>

            {/* READING PROGRESS */}

            <div
                className="blog-reading-progress"
                role="progressbar"
                aria-label="Article reading progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                    Math.round(readingProgress)
                }
            >

                <div
                    className="blog-reading-progress-fill"
                    style={{
                        width: `${readingProgress}%`,
                    }}
                />

            </div>

            {/* ARTICLE HEADER */}

            <header className="blog-detail-header">

                <div className="portfolio-container">

                    <Breadcrumb
                        items={[
                            {
                                label: 'Blog',
                                href: '/blog',
                            },
                            {
                                label: post.title,
                            },
                        ]}
                    />

                    <div className="blog-detail-heading">

                        <div className="blog-detail-labels">

                            <span className="blog-category">

                                {categoryLabel}

                            </span>

                            {post.isPlaceholder && (

                                <span className="blog-preview-label">

                                    Development Preview

                                </span>

                            )}

                        </div>

                        <h1>{post.title}</h1>

                        <p className="blog-detail-excerpt">

                            {post.excerpt}

                        </p>

                        <div className="blog-detail-metadata">

                            <span>

                                <UserRound size={18} />

                                {post.author}

                            </span>

                            {publicationDate && (

                                <span>

                                    <CalendarDays size={18} />

                                    {publicationDate}

                                </span>

                            )}

                            {readingTime !== null && (

                                <span>

                                    <Clock size={18} />

                                    {readingTime} min read

                                </span>

                            )}

                        </div>

                        {updatedDate &&
                            updatedDate !== publicationDate && (

                            <p className="blog-updated-date">

                                Last updated: {updatedDate}

                            </p>

                        )}

                        <div className="blog-tags">

                            {post.tags.map((tag) => (

                                <span key={tag}>

                                    {tag}

                                </span>

                            ))}

                        </div>

                    </div>

                    {/* ARTICLE COVER */}

                    <div className="blog-detail-cover">

                        {post.coverImage ? (

                            <img
                                src={post.coverImage}
                                alt={post.title}
                            />

                        ) : (

                            <div className="blog-cover-placeholder">

                                <BookOpen
                                    size={95}
                                    strokeWidth={1.2}
                                    aria-hidden="true"
                                />

                            </div>

                        )}

                    </div>

                </div>

            </header>

            {/* ARTICLE AND SIDEBAR */}

            <section className="portfolio-section blog-detail-section">

                <div className="portfolio-container">

                    <div className="blog-detail-layout">

                        {/* TABLE OF CONTENTS */}

                        <aside className="blog-detail-sidebar">

                            <BlogTableOfContents
                                sections={post.content}
                            />

                        </aside>

                        {/* MAIN ARTICLE */}

                        <article
                            ref={articleRef}
                            className="blog-article-body"
                        >

                            <PortfolioBlogRequestFlow slug={post.slug} primaryIsPublished={visibleBlogPosts.some(article => article.slug === 'how-laravel-inertia-and-react-work-together' && canReadBlogPost(article))} />
                            {post.content.map((section) => (

                                <section
                                    key={section.id}
                                    id={getBlogSectionId(section.id)}
                                    className="blog-article-section"
                                >

                                    <h2>{section.heading}</h2>

                                    {section.paragraphs.map(
                                        (paragraph, index) => (

                                            <p
                                                key={
                                                    `${section.id}-${index}`
                                                }
                                            >

                                                {paragraph}

                                            </p>

                                        ),
                                    )}

                                    {section.code && (

                                        <BlogCodeBlock
                                            code={section.code}
                                            language={
                                                section.codeLanguage
                                            }
                                        />

                                    )}

                                </section>

                            ))}

                        </article>

                    </div>

                    {/* ARTICLE FOOTER */}

                    <div className="blog-article-footer">

                        {/* ARTICLE SHARING */}

                        {!post.isPlaceholder &&
                            post.status === 'published' && (

                            <BlogShare
                                key={post.id}
                                title={post.title}
                                slug={post.slug}
                            />

                        )}

                        {/* AUTHOR INFORMATION */}

                        <BlogAuthor />

                        {/* RELATED PROJECT CASE STUDIES */}

                        {relatedProjects.length > 0 && (

                            <section className="blog-related-projects">

                                <h2>Related Projects</h2>

                                <p>

                                    Explore the practical software
                                    projects connected to this
                                    technical article.

                                </p>

                                {relatedProjects.map((project) => (

                                    <Link
                                        key={project.id}
                                        href={`/projects/${project.slug}`}
                                        className="blog-related-project"
                                    >

                                        <Code2 size={24} />

                                        <div>

                                            <h3>{project.title}</h3>

                                            <p>{project.description}</p>

                                        </div>

                                        <ArrowUpRight size={19} />

                                    </Link>

                                ))}

                            </section>

                        )}

                        {/* PREVIOUS AND NEXT ARTICLES */}

                        {(previousArticle || nextArticle) && (

                            <nav
                                className="blog-article-navigation"
                                aria-label="Article navigation"
                            >

                                {previousArticle && (

                                    <Link
                                        href={`/blog/${previousArticle.slug}`}
                                    >

                                        <span>

                                            <ArrowLeft size={16} />

                                            Previous Article

                                        </span>

                                        <strong>

                                            {previousArticle.title}

                                        </strong>

                                    </Link>

                                )}

                                {nextArticle && (

                                    <Link
                                        href={`/blog/${nextArticle.slug}`}
                                    >

                                        <span>

                                            Next Article

                                            <ArrowRight size={16} />

                                        </span>

                                        <strong>

                                            {nextArticle.title}

                                        </strong>

                                    </Link>

                                )}

                            </nav>

                        )}

                        <Link
                            href="/blog"
                            className="portfolio-btn-outline"
                        >

                            <ArrowLeft size={17} />

                            Back to All Articles

                        </Link>

                    </div>

                </div>

            </section>

            {/* RELATED ARTICLES */}

            <RelatedArticles post={post} />

            {/* PROFESSIONAL CONNECTIONS */}

            <ProfessionalConnections />

        </>
    );
}

/* =========================================
   DYNAMIC BLOG DETAILS PAGE
========================================= */

export default function BlogDetails({
    post,
}: BlogDetailsProps) {


    /* ARTICLE NOT FOUND */

    if (!post) {

        return (
            <>

                <Head title="Article Not Found">

                    <meta
                        name="robots"
                        content="noindex, nofollow"
                    />

                </Head>

                <section className="portfolio-section">

                    <div className="portfolio-container">

                        <div className="experience-empty">

                            <FileQuestion size={65} />

                            <h1>Article Not Found</h1>

                            <p>

                                This article is unavailable,
                                has not been published or
                                may have been removed.

                            </p>

                            <Link
                                href="/blog"
                                className="portfolio-btn-primary"
                            >

                                <ArrowLeft size={18} />

                                Return to Blog

                            </Link>

                        </div>

                    </div>

                </section>

            </>
        );
    }

    return (
        <BlogArticle
            key={post.slug}
            post={post}
        />
    );
}
