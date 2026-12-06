import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import AboutSection from
    '@/components/portfolio/about-section';

import ProfessionalStatistics from
    '@/components/portfolio/professional-statistics';

import DevelopmentPhilosophy from
    '@/components/portfolio/development-philosophy';

import EducationSection from
    '@/components/portfolio/education-section';

/* =========================================
   PROFESSIONAL ABOUT PAGE
========================================= */

export default function About() {

    return (
        <>

            {/* SEO Information */}

            <Head title="About Me">

                <meta
                    name="description"
                    content="Learn about Burhan Ahmad, a Software Engineering student, his academic background, technical interests, development philosophy and professional career objectives."
                />

            </Head>

            {/* Page Header */}

            <PageHeader

                title="About"

                highlightedTitle="Me"

                eyebrow="MY PROFESSIONAL STORY"

                description="Get to know the person behind the applications, ideas and code. Explore my academic journey, technical interests and development philosophy."

                breadcrumbs={[
                    {
                        label: 'About Me',
                    },
                ]}

            />

            {/* Professional Biography */}

            <AboutSection showAboutButton={false} />

            {/* Professional Statistics */}

            <ProfessionalStatistics />

            {/* Development Philosophy */}

            <DevelopmentPhilosophy />

            {/* Academic Journey */}

            <EducationSection />

        </>
    );
}