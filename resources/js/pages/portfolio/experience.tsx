import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import ExperienceOverview from
    '@/components/portfolio/experience-overview';

import ExperienceTimeline from
    '@/components/portfolio/experience-timeline';

import ProfessionalConnections from
    '@/components/portfolio/professional-connections';

/* =========================================
   PROFESSIONAL EXPERIENCE PAGE
========================================= */

export default function Experience() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Experience & Contributions">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's independent software development experience, academic projects, technical contributions and professional development journey."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Experience &"

                highlightedTitle="Contributions"

                eyebrow="MY PROFESSIONAL JOURNEY"

                description="Explore my practical software development experience, independent applications, academic projects and continuous professional growth."

                breadcrumbs={[
                    {
                        label: 'Experience',
                    },
                ]}

            />

            {/* EXPERIENCE STATISTICS */}

            <ExperienceOverview />

            {/* EXPERIENCE TIMELINE */}

            <ExperienceTimeline />

            {/* PROFESSIONAL CONNECTIONS */}

            <ProfessionalConnections />

        </>
    );
}