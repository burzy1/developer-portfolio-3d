import { Head } from '@inertiajs/react';
import { DepthPanel } from '@/components/portfolio/next-3d/panel';
import { ServiceHandoff } from '@/components/portfolio/next-3d/service-handoff';

import PageHeader from
    '@/components/portfolio/page-header';

import ServiceExplorer from
    '@/components/portfolio/service-explorer';

import DevelopmentProcess from
    '@/components/portfolio/development-process';

import ServiceFAQ from
    '@/components/portfolio/service-faq';

import ProfessionalConnections from
    '@/components/portfolio/professional-connections';

/* =========================================
   PROFESSIONAL SERVICES PAGE
========================================= */

export default function Services() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Professional Services">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's software development services, including full-stack web development, frontend development, backend systems, database design and developing AI integration capabilities."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Professional"

                highlightedTitle="Services"

                eyebrow="BUILDING DIGITAL SOLUTIONS"

                description="Explore my software development capabilities, practical technical solutions and structured approach to building modern applications."

                breadcrumbs={[
                    {
                        label: 'Services',
                    },
                ]}

            />

            {/* PROFESSIONAL SERVICES */}

            <ServiceExplorer />
            <DepthPanel id="service-inquiry-handoff" number="09" title="Service-to-Inquiry Handoff">
                <ServiceHandoff />
            </DepthPanel>

            {/* DEVELOPMENT WORKFLOW */}

            <DevelopmentProcess />

            {/* FREQUENTLY ASKED QUESTIONS */}

            <ServiceFAQ />

            {/* PROFESSIONAL CONNECTIONS */}

            <ProfessionalConnections />

        </>
    );
}