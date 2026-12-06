import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Head, usePage } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import ContactMethods from
    '@/components/portfolio/contact-methods';

import ContactForm from
    '@/components/portfolio/contact-form';

import ContactSidebar from
    '@/components/portfolio/contact-sidebar';

/* =========================================
   PROFESSIONAL CONTACT PAGE
========================================= */

export default function Contact() {
    const { services: portfolioServices } = usePortfolioContent();


    const { url } = usePage();

    /* =====================================
       AUTOMATIC SERVICE SELECTION
    ===================================== */

    const searchParams = new URL(
        url,
        'http://portfolio.local',
    ).searchParams;

    const requestedService =
        searchParams.get('service') ?? '';

    const validService = portfolioServices.find(
        (service) =>
            !service.isPlaceholder &&
            service.slug === requestedService,
    );

    const initialService =
        validService?.slug ?? '';

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Contact & Professional Inquiries">

                <meta
                    head-key="description"
                    name="description"
                    content="Contact Burhan Ahmad for software development projects, internships, professional opportunities and technical collaborations."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Let's Build"

                highlightedTitle="Something Together"

                eyebrow="LET'S START A CONVERSATION"

                description="Have a project, professional opportunity or technical collaboration in mind? Let's connect and explore how we can work together."

                breadcrumbs={[
                    {
                        label: 'Contact',
                    },
                ]}

            />

            {/* DIRECT CONTACT METHODS */}

            <ContactMethods />

            {/* CONTACT FORM AND SIDEBAR */}

            <section className="portfolio-section contact-main-section">

                <div className="portfolio-container">

                    <div className="contact-main-layout">

                        <ContactForm
                            key={initialService}
                            initialService={initialService}
                        />

                        <ContactSidebar />

                    </div>

                </div>

            </section>

        </>
    );
}