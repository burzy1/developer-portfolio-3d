import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import FeaturedBlog from
    '@/components/portfolio/featured-blog';

import BlogExplorer from
    '@/components/portfolio/blog-explorer';

import ProfessionalConnections from
    '@/components/portfolio/professional-connections';

/* =========================================
   PROFESSIONAL TECHNICAL BLOG PAGE
========================================= */

export default function Blog() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Technical Blog & Insights">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's technical blog covering software engineering, Laravel, React, TypeScript, artificial intelligence, database engineering and modern application development."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Technical Blog &"

                highlightedTitle="Insights"

                eyebrow="KNOWLEDGE SHARING & DEVELOPMENT"

                description="Exploring software engineering principles, modern development technologies, practical tutorials and insights from my software development journey."

                breadcrumbs={[
                    {
                        label: 'Blog',
                    },
                ]}

            />

            {/* FEATURED ARTICLE */}

            <FeaturedBlog />

            {/* ADVANCED BLOG EXPLORER */}

            <BlogExplorer />

            {/* PROFESSIONAL CONNECTIONS */}

            <ProfessionalConnections />

        </>
    );
}