import usePortfolioContent from '@/hooks/use-portfolio-content';
import { BookOpen } from 'lucide-react';

import BlogCard from
    '@/components/portfolio/blog-card';

import {
    canReadBlogPost,
} from '@/utils/portfolio/blog';

import type {
    PortfolioBlogPost,
} from '@/types/portfolio';

interface RelatedArticlesProps {
    post: PortfolioBlogPost;
}

/* =========================================
   RELATED ARTICLE RECOMMENDATIONS
========================================= */

export default function RelatedArticles({
    post,
}: RelatedArticlesProps) {
    const { blogPosts: visibleBlogPosts } = usePortfolioContent();


    const relatedPosts = visibleBlogPosts

        .filter(
            (article) =>
                article.id !== post.id &&
                canReadBlogPost(article),
        )

        .map((article) => {

            const matchingTags =
                article.tags.filter(
                    (tag) =>
                        post.tags.some(
                            (currentTag) =>
                                currentTag.toLowerCase() ===
                                tag.toLowerCase(),
                        ),
                ).length;

            const categoryScore =
                article.category === post.category
                    ? 3
                    : 0;

            return {

                article,

                score:
                    categoryScore +
                    matchingTags,
            };
        })

        .filter((item) => item.score > 0)

        .sort((a, b) => b.score - a.score)

        .slice(0, 3)

        .map((item) => item.article);

    if (relatedPosts.length === 0) {
        return null;
    }

    return (
        <section className="portfolio-section blog-section">

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <BookOpen size={16} />

                        CONTINUE LEARNING

                    </span>

                    <h2>

                        Related{' '}

                        <span className="portfolio-gradient-text">

                            Articles

                        </span>

                    </h2>

                    <p>

                        Explore more articles covering similar
                        technologies and development concepts.

                    </p>

                </div>

                <div className="blog-grid">

                    {relatedPosts.map((article) => (

                        <BlogCard
                            key={article.id}
                            post={article}
                        />

                    ))}

                </div>

            </div>

        </section>
    );
}