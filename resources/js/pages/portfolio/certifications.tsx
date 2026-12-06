import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import CertificationExplorer from
    '@/components/portfolio/certification-explorer';

/* =========================================
   PROFESSIONAL CERTIFICATIONS PAGE
========================================= */

export default function Certifications() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Certifications & Credentials">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's professional certifications, technical credentials, artificial intelligence learning and software development achievements."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Certifications &"

                highlightedTitle="Credentials"

                eyebrow="CONTINUOUS PROFESSIONAL LEARNING"

                description="Explore my technical certifications, professional development credentials and commitment to continuous learning in software engineering and modern technologies."

                breadcrumbs={[
                    {
                        label: 'Certifications',
                    },
                ]}

            />

            {/* CERTIFICATION EXPLORER */}

            <CertificationExplorer />

        </>
    );
}