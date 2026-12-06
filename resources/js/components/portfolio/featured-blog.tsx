import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Star } from 'lucide-react';

import BlogCard from
    '@/components/portfolio/blog-card';

/* =========================================
   FEATURED TECHNICAL ARTICLES
========================================= */

export default function FeaturedBlog() {
    const { blogPosts: visibleBlogPosts } = usePortfolioContent();


    const featuredPost =
        visibleBlogPosts.find(
            (post) => post.featured,
        );

    if (!featuredPost) {
        return null;
    }

    return (
        <section
            className="portfolio-section blog-section"
            aria-labelledby="featured-blog-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <Star size={16} />

                        FEATURED TECHNICAL INSIGHT

                    </span>

                    <h2 id="featured-blog-heading">

                        Featured{' '}

                        <span className="portfolio-gradient-text">

                            Article

                        </span>

                    </h2>

                    <p>

                        Explore a selected topic from my
                        software engineering and development
                        journey.

                    </p>

                </div>

                <BlogCard
                    post={featuredPost}
                    featuredLayout
                />

            </div>

        </section>
    );
}