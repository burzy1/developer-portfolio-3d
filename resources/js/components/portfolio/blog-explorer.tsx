import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useState } from 'react';
import { useRemember } from '@inertiajs/react';
import BlogTopicMap, { buildTopics, topicKey } from '@/components/portfolio/blog-topic-map/topic-map';

import {
    BookOpen,
    Search,
    SlidersHorizontal,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    FolderOpen,
} from 'lucide-react';

import BlogCard from
    '@/components/portfolio/blog-card';

import { blogCategories } from '@/config/portfolio-blog';

import type {
    BlogCategory,
} from '@/types/portfolio';

/* =========================================
   BLOG FILTER TYPES
========================================= */

type BlogSort =
    | 'newest'
    | 'oldest'
    | 'title-asc'
    | 'title-desc'
    | 'featured';

const POSTS_PER_PAGE = 6;

/* =========================================
   AVAILABLE TECHNOLOGY TAGS
========================================= */



/* =========================================
   ADVANCED BLOG EXPLORER
========================================= */

export default function BlogExplorer() {
    const { blogPosts: visibleBlogPosts } = usePortfolioContent();

    const availableTags = buildTopics(visibleBlogPosts);

    const [search, setSearch] = useState('');

    const [category, setCategory] =
        useState<BlogCategory | 'all'>('all');

    const [rememberedTag, setTag] = useRemember('all', 'portfolio-blog-topic-v1');
    const tag = availableTags.some(({ key }) => key === rememberedTag)
        ? rememberedTag : 'all';

    const [sortBy, setSortBy] =
        useState<BlogSort>('featured');

    const [featuredOnly, setFeaturedOnly] =
        useState(false);

    const [currentPage, setCurrentPage] =
        useState(1);

    /* =====================================
       ARTICLE SEARCH AND FILTERING
    ===================================== */

    const searchQuery =
        search.trim().toLowerCase();

    const filteredPosts = visibleBlogPosts
        .filter((post) => {

            const searchableText = [
                post.title,
                post.excerpt,
                post.author,
                ...post.tags,
            ].join(' ').toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            const matchesCategory =
                category === 'all' ||
                post.category === category;

            const matchesTag =
                tag === 'all' ||
                post.tags.some((item) => topicKey(item) === tag);

            const matchesFeatured =
                !featuredOnly ||
                post.featured;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesTag &&
                matchesFeatured
            );

        }).sort((a, b) => {

            if (sortBy === 'title-asc') {
                return a.title.localeCompare(b.title);
            }

            if (sortBy === 'title-desc') {
                return b.title.localeCompare(a.title);
            }

            if (
                sortBy === 'newest' ||
                sortBy === 'oldest'
            ) {

                if (!a.publishedAt) {
                    return b.publishedAt ? 1 : 0;
                }

                if (!b.publishedAt) {
                    return -1;
                }

                return sortBy === 'oldest'
                    ? a.publishedAt.localeCompare(
                        b.publishedAt,
                    )
                    : b.publishedAt.localeCompare(
                        a.publishedAt,
                    );
            }

            return Number(b.featured) -
                Number(a.featured);
        });

    /* =====================================
       PAGINATION
    ===================================== */

    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredPosts.length / POSTS_PER_PAGE,
        ),
    );

    const activePage =
        Math.min(currentPage, totalPages);

    const startIndex =
        (activePage - 1) * POSTS_PER_PAGE;

    const paginatedPosts = filteredPosts.slice(
        startIndex,
        startIndex + POSTS_PER_PAGE,
    );

    /* =====================================
       RESET FILTERS
    ===================================== */

    const resetFilters = () => {

        setSearch('');
        setCategory('all');
        setTag('all');
        setSortBy('featured');
        setFeaturedOnly(false);
        setCurrentPage(1);
    };

    const hasActiveFilters =
        search !== '' ||
        category !== 'all' ||
        tag !== 'all' ||
        sortBy !== 'featured' ||
        featuredOnly;

    const changePage = (page: number) => {

        if (page < 1 || page > totalPages) {
            return;
        }

        setCurrentPage(page);

        document
            .getElementById('blog-results')
            ?.scrollIntoView({
                block: 'start',
            });
    };

    return (
        <section
            id="blog-explorer"
            className="portfolio-section blog-section"
            aria-labelledby="blog-explorer-heading"
        >

            <div className="portfolio-container">

                {/* SECTION HEADING */}

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <BookOpen size={16} />

                        KNOWLEDGE SHARING

                    </span>

                    <h2 id="blog-explorer-heading">

                        Explore My{' '}

                        <span className="portfolio-gradient-text">

                            Articles

                        </span>

                    </h2>

                    <p>

                        Discover software engineering concepts,
                        development tutorials and technical
                        insights.

                    </p>

                </div>

                <BlogTopicMap
                    topics={availableTags}
                    selected={tag}
                    onChoose={(topic) => {
                        setTag(topic);
                        setCurrentPage(1);
                    }}
                />

                {/* FILTER PANEL */}

                <div className="project-explorer-panel">

                    <div className="project-filter-heading">

                        <SlidersHorizontal size={20} />

                        <h3>Search & Filter Articles</h3>

                    </div>

                    {/* SEARCH */}

                    <div className="project-search-wrapper">

                        <Search size={20} />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => {

                                setSearch(event.target.value);

                                setCurrentPage(1);
                            }}
                            placeholder="Search articles or technologies..."
                            aria-label="Search blog articles"
                        />

                    </div>

                    {/* FILTER OPTIONS */}

                    <div className="blog-filter-grid">

                        <label className="project-filter-field">

                            <span>Category</span>

                            <select
                                value={category}
                                onChange={(event) => {

                                    setCategory(
                                        event.target.value as
                                            BlogCategory | 'all',
                                    );

                                    setCurrentPage(1);
                                }}
                            >

                                {blogCategories.map((item) => (

                                    <option
                                        key={item.value}
                                        value={item.value}
                                    >

                                        {item.label}

                                    </option>

                                ))}

                            </select>

                        </label>

                        {/* TECHNOLOGY TAG */}

                        <label className="project-filter-field">

                            <span>Technology Tag</span>

                            <select
                                value={tag}
                                onChange={(event) => {

                                    setTag(event.target.value);

                                    setCurrentPage(1);
                                }}
                            >

                                <option value="all">

                                    All Technologies

                                </option>

                                {availableTags.map((item) => (

                                    <option
                                        key={item.key}
                                        value={item.key}
                                    >

                                        {item.label}

                                    </option>

                                ))}

                            </select>

                        </label>

                        {/* SORTING */}

                        <label className="project-filter-field">

                            <span>Sort Articles</span>

                            <select
                                value={sortBy}
                                onChange={(event) => {

                                    setSortBy(
                                        event.target.value as
                                            BlogSort,
                                    );

                                    setCurrentPage(1);
                                }}
                            >

                                <option value="featured">
                                    Featured First
                                </option>

                                <option value="newest">
                                    Newest First
                                </option>

                                <option value="oldest">
                                    Oldest First
                                </option>

                                <option value="title-asc">
                                    Name: A — Z
                                </option>

                                <option value="title-desc">
                                    Name: Z — A
                                </option>

                            </select>

                        </label>

                    </div>

                    {/* FEATURED FILTER */}

                    <div className="project-filter-bottom">

                        <label className="project-featured-checkbox">

                            <input
                                type="checkbox"
                                checked={featuredOnly}
                                onChange={(event) => {

                                    setFeaturedOnly(
                                        event.target.checked,
                                    );

                                    setCurrentPage(1);
                                }}
                            />

                            Featured Articles Only

                        </label>

                        <button
                            type="button"
                            className="project-reset-button"
                            onClick={resetFilters}
                            disabled={!hasActiveFilters}
                        >

                            <RotateCcw size={16} />

                            Clear All Filters

                        </button>

                    </div>

                </div>

                {/* RESULTS TOOLBAR */}

                <div
                    id="blog-results"
                    className="project-results-toolbar blog-results-toolbar"
                >

                    <p aria-live="polite">

                        {filteredPosts.length > 0 ? (

                            <>

                                Showing{' '}

                                <strong>
                                    {startIndex + 1}
                                    {' — '}
                                    {startIndex + paginatedPosts.length}
                                </strong>

                                {' '}of{' '}

                                <strong>
                                    {filteredPosts.length}
                                </strong>

                                {' '}matching articles

                            </>

                        ) : (

                            'No matching articles'

                        )}

                    </p>

                </div>

                {/* ARTICLE RESULTS */}

                {paginatedPosts.length > 0 ? (

                    <div className="blog-grid">

                        {paginatedPosts.map((post) => (

                            <BlogCard
                                key={post.id}
                                post={post}
                            />

                        ))}

                    </div>

                ) : (

                    <div className="experience-empty">

                        <FolderOpen size={48} />

                        <h3>

                            {visibleBlogPosts.length === 0
                                ? 'Articles Coming Soon'
                                : 'No Matching Articles'}

                        </h3>

                        <p>

                            {visibleBlogPosts.length === 0
                                ? 'Technical articles will be published here.'
                                : 'Try another search or change your selected filters.'}

                        </p>

                        {visibleBlogPosts.length > 0 && (

                            <button
                                type="button"
                                className="portfolio-btn-outline"
                                onClick={resetFilters}
                            >

                                View All Articles

                            </button>

                        )}

                    </div>

                )}

                {/* PAGINATION */}

                {totalPages > 1 && (

                    <nav
                        className="blog-pagination"
                        aria-label="Blog pagination"
                    >

                        <button
                            type="button"
                            className="blog-page-button"
                            disabled={activePage === 1}
                            onClick={() =>
                                changePage(activePage - 1)
                            }
                            aria-label="Previous page"
                        >

                            <ChevronLeft size={19} />

                        </button>

                        {Array.from(
                            { length: totalPages },
                            (_, index) => index + 1,
                        ).map((page) => (

                            <button
                                key={page}
                                type="button"
                                aria-label={`Page ${page}`}
                                aria-current={
                                    activePage === page
                                        ? 'page'
                                        : undefined
                                }
                                className={`blog-page-button ${
                                    activePage === page
                                        ? 'blog-page-active'
                                        : ''
                                }`}
                                onClick={() =>
                                    changePage(page)
                                }
                            >

                                {page}

                            </button>

                        ))}

                        <button
                            type="button"
                            className="blog-page-button"
                            disabled={
                                activePage === totalPages
                            }
                            onClick={() =>
                                changePage(activePage + 1)
                            }
                            aria-label="Next page"
                        >

                            <ChevronRight size={19} />

                        </button>

                    </nav>

                )}

            </div>

        </section>
    );
}