import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import AchievementsOverview from
    '@/components/portfolio/achievements-overview';

import AchievementExplorer from
    '@/components/portfolio/achievement-explorer';

import ProfessionalConnections from
    '@/components/portfolio/professional-connections';

/* =========================================
   PROFESSIONAL ACHIEVEMENTS PAGE
========================================= */

export default function Achievements() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Achievements & Milestones">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's software development milestones, technical accomplishments, academic achievements and professional learning journey."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Achievements &"

                highlightedTitle="Milestones"

                eyebrow="MY GROWTH & ACCOMPLISHMENTS"

                description="Explore the milestones, accomplishments and practical development experiences that represent my continuous growth as a software engineering student and developer."

                breadcrumbs={[
                    {
                        label: 'Achievements',
                    },
                ]}

            />

            {/* ACHIEVEMENT STATISTICS */}

            <AchievementsOverview />

            {/* ACHIEVEMENT EXPLORER */}

            <AchievementExplorer />

            {/* PROFESSIONAL CONNECTIONS */}

            <ProfessionalConnections />

        </>
    );
}