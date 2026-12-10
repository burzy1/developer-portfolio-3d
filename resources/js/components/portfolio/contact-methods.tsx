import ContactPath from './contact-motion-batch/contact-path';

import {
    Mail,
    Phone,
    MessageCircle,
    Linkedin,
    Github,
    ArrowUpRight,
    ContactRound,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type {
    ContactMethod,
    PortfolioContactMethod,
} from '@/types/portfolio';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';

/* =========================================
   CONTACT METHOD ICONS
========================================= */

const contactIcons:
    Record<ContactMethod, LucideIcon> = {

    email: Mail,

    phone: Phone,

    whatsapp: MessageCircle,

    linkedin: Linkedin,

    github: Github,
};

/* =========================================
   PROFESSIONAL CONTACT METHODS
========================================= */

export default function ContactMethods() {

    /* =====================================
       DYNAMIC PROFILE AND CONTACT DATA
    ===================================== */

    const { profile, contact } =
        usePortfolioProfile();

    const portfolioContactMethods:
        PortfolioContactMethod[] = [];

    /* EMAIL */

    if (contact.email) {

        portfolioContactMethods.push({

            id: 1,

            type: 'email',

            title: 'Email Me',

            value: contact.email,

            description:
                'Professional inquiries and project discussions.',

            href: `mailto:${contact.email}`,

            external: false,
        });
    }

    /* WHATSAPP */

    if (contact.whatsapp) {

        portfolioContactMethods.push({

            id: 2,

            type: 'whatsapp',

            title: 'WhatsApp',

            value:
                contact.phoneDisplay ??
                'Start a conversation',

            description:
                'Connect directly and discuss your requirements.',

            href: `https://wa.me/${contact.whatsapp}`,

            external: true,
        });
    }

    /* PHONE */

    if (contact.phone) {

        portfolioContactMethods.push({

            id: 3,

            type: 'phone',

            title: 'Call Me',

            value:
                contact.phoneDisplay ??
                contact.phone,

            description:
                'Discuss professional opportunities.',

            href: `tel:${contact.phone}`,

            external: false,
        });
    }

    /* SOCIAL MEDIA PROFILES */

    const linkedin = profile.socialLinks.find(
        (link) => link.platform === 'linkedin',
    );

    const github = profile.socialLinks.find(
        (link) => link.platform === 'github',
    );

    /* LINKEDIN */

    if (linkedin) {

        portfolioContactMethods.push({

            id: 4,

            type: 'linkedin',

            title: 'LinkedIn',

            value: linkedin.label,

            description:
                'Connect with me professionally.',

            href: linkedin.url,

            external: true,
        });
    }

    /* GITHUB */

    if (github) {

        portfolioContactMethods.push({

            id: 5,

            type: 'github',

            title: 'GitHub',

            value: github.label,

            description:
                'Explore my software development projects.',

            href: github.url,

            external: true,
        });
    }

    /* NO AVAILABLE CONTACT METHODS */

    if (portfolioContactMethods.length === 0) {
        return null;
    }

    /* =====================================
       CONTACT METHODS USER INTERFACE
    ===================================== */

    return (
        <section
            className="portfolio-section contact-methods-section"
            aria-labelledby="contact-methods-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <ContactRound size={16} />

                        DIRECT COMMUNICATION

                    </span>

                    <h2 id="contact-methods-heading">

                        Get in{' '}

                        <span className="portfolio-gradient-text">

                            Touch

                        </span>

                    </h2>

                    <p>

                        Choose your preferred way to
                        connect with me.

                    </p>

                </div>

                <div className="contact-methods-grid">

                    {portfolioContactMethods.map(
                        (method) => {

                            const Icon =
                                contactIcons[method.type];

                            return (

                                <a
                                    key={method.id}
                                    href={method.href}
                                    target={
                                        method.external
                                            ? '_blank'
                                            : undefined
                                    }
                                    rel={
                                        method.external
                                            ? 'noopener noreferrer'
                                            : undefined
                                    }
                                    className={`contact-method-card contact-method-${method.type}`}
                                >

                                    <div className="contact-method-top">

                                        <div className="contact-method-icon">

                                            <Icon size={28} />

                                        </div>

                                        <ContactPath />

                                        <ArrowUpRight
                                            size={19}
                                            className="contact-method-arrow"
                                        />

                                    </div>

                                    <h3>{method.title}</h3>

                                    <strong>

                                        {method.value}

                                    </strong>

                                    <p>

                                        {method.description}

                                    </p>

                                </a>

                            );
                        },
                    )}

                </div>

            </div>

        </section>
    );
}