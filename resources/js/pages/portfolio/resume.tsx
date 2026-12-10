import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import ResumeActions from
    '@/components/portfolio/resume-actions';

import ResumePrintPanel from '@/components/portfolio/final-career/resume-print-panel';

import ProfessionalConnections from
    '@/components/portfolio/professional-connections';

/* =========================================
   PROFESSIONAL RESUME PAGE
========================================= */

export default function Resume() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Professional Resume">

                <meta
                    name="description"
                    content="View and download Burhan Ahmad's professional resume, including software engineering education, full-stack development skills, projects, certifications and technical experience."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Resume &"

                highlightedTitle="Qualifications"

                eyebrow="MY PROFESSIONAL PROFILE"

                description="Explore my professional qualifications, technical skills, academic background and practical software development experience. Download my latest resume or view it directly online."

                breadcrumbs={[
                    {
                        label: 'Resume',
                    },
                ]}

            />

            {/* DOWNLOAD AND PRINT ACTIONS */}

            <ResumeActions />

            {/* DYNAMIC PROFESSIONAL RESUME */}

            <ResumePrintPanel />

            {/* PROFESSIONAL CONNECTIONS */}

            <ProfessionalConnections />

        </>
    );
}