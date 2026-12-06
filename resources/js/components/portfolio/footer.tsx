import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Link, usePage } from '@inertiajs/react';

import {
    ArrowUp,
    ArrowUpRight,
    Github,
    Linkedin,
    Facebook,
    Instagram,
    Youtube,
    Mail,
    Globe,
    MapPin,
    Code2,
    BriefcaseBusiness,
    ChevronRight,
} from 'lucide-react';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';

import {
    portfolioNavigation,
} from '@/config/portfolio-navigation';

/* =========================================
   SOCIAL MEDIA ICONS
========================================= */

const socialIcons = {
    github: Github,
    linkedin: Linkedin,
    facebook: Facebook,
    instagram: Instagram,
    youtube: Youtube,
    email: Mail,
    website: Globe,
};

/* =========================================
   FOOTER NAVIGATION GROUPS
========================================= */

const footerGroups = [
    {
        title: 'Explore',

        links: [
            '/',
            '/about',
            '/projects',
            '/skills',
            '/blog',
            '/insights',
        ],
    },

    {
        title: 'Professional',

        links: [
            '/education',
            '/experience',
            '/certifications',
            '/achievements',
            '/resume',
        ],
    },
];

/* =========================================
   FOOTER SERVICES
========================================= */



/* =========================================
   PROFESSIONAL FOOTER
========================================= */

export default function Footer() {
    const { settings } = usePortfolioContent();
    const brandName = settings.siteName.endsWith('.dev') ? settings.siteName.slice(0, -4) : settings.siteName;
    const brandSuffix = settings.siteName.endsWith('.dev') ? '.dev' : '';


    const { profile: portfolioProfile } =
        usePortfolioProfile();

    const { url } = usePage();

    const currentYear = new Date().getFullYear();

    const scrollToTop = () => {

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        window.scrollTo({
            top: 0,

            behavior: reduceMotion
                ? 'instant'
                : 'smooth',
        });
    };

    return (
        <footer className="portfolio-footer">

            <div className="portfolio-container">

                {/* =============================
                    CONTACT CTA
                ============================== */}

                {url.split(/[?#]/)[0] === '/' && <section className="portfolio-footer-cta">

                    <div className="portfolio-footer-cta-content">

                        <span className="portfolio-footer-eyebrow">

                            HAVE A PROJECT IN MIND?

                        </span>

                        <h2>

                            Let's build something{' '}

                            <span className="portfolio-gradient-text">

                                together.

                            </span>

                        </h2>

                        <p>

                            Interested in software development,
                            collaboration or professional
                            opportunities? Let's connect.

                        </p>

                    </div>

                    <Link
                        href="/contact"
                        className="portfolio-btn-primary"
                    >

                        Get in Touch

                        <ArrowUpRight size={18} />

                    </Link>

                </section>}

                {/* =============================
                    MAIN FOOTER
                ============================== */}

                <div className="portfolio-footer-grid">

                    {/* BRAND AND INTRODUCTION */}

                    <div className="portfolio-footer-brand">

                        <Link
                            href="/"
                            className="portfolio-brand"
                        >

                            <span className="portfolio-brand-icon">{brandName.charAt(0).toUpperCase()}</span>

                            <span className="portfolio-brand-name">{brandName}

                                <span className="portfolio-brand-accent">{brandSuffix}</span>

                            </span>

                        </Link>

                        <p className="portfolio-footer-description">

                            {portfolioProfile.introduction}

                        </p>

                        {/* SOCIAL LINKS */}

                        {portfolioProfile.socialLinks.length > 0 && (

                            <div className="portfolio-footer-socials">

                                {portfolioProfile.socialLinks.map(
                                    (social) => {

                                        const Icon =
                                            socialIcons[social.platform];

                                        return (

                                            <a
                                                key={social.id}
                                                href={social.url}
                                                target={
                                                    social.platform === 'email'
                                                        ? undefined
                                                        : '_blank'
                                                }
                                                rel="noopener noreferrer"
                                                className="portfolio-social-link"
                                                aria-label={social.label}
                                                title={social.label}
                                            >

                                                <Icon size={18} />

                                            </a>

                                        );
                                    },
                                )}

                            </div>

                        )}

                    </div>

                    {/* =========================
                        GROUPED NAVIGATION
                    ========================== */}

                    {footerGroups.map((group) => (

                        <div
                            key={group.title}
                            className="portfolio-footer-column"
                        >

                            <h3>{group.title}</h3>

                            <nav
                                className="portfolio-footer-links"
                                aria-label={`${group.title} navigation`}
                            >

                                {group.links.map((href) => {

                                    const item =
                                        portfolioNavigation.find(
                                            (navigation) =>
                                                navigation.href === href,
                                        );

                                    if (!item) {
                                        return null;
                                    }

                                    return (

                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className="portfolio-footer-link"
                                        >

                                            <ChevronRight
                                                size={13}
                                                aria-hidden="true"
                                            />

                                            <span>

                                                {item.href === '/about'
                                                    ? 'About Me'
                                                    : item.href === '/certifications'
                                                        ? 'Certifications'
                                                        : item.title}

                                            </span>

                                        </Link>

                                    );

                                })}

                            </nav>

                        </div>

                    ))}

                    {/* =========================
                        PROFESSIONAL INFORMATION
                    ========================== */}

                    <div className="portfolio-footer-column">

                        <h3>Get in Touch</h3>

                        <div className="portfolio-footer-info">

                            <div className="portfolio-footer-info-item">

                                <MapPin size={17} />

                                <span>

                                    {portfolioProfile.location}

                                </span>

                            </div>

                            <div className="portfolio-footer-info-item">

                                <BriefcaseBusiness size={17} />

                                <span>

                                    Professional Opportunities

                                </span>

                            </div>

                            <div className="portfolio-footer-info-item">

                                <Code2 size={17} />

                                <span>

                                    Software Development

                                </span>

                            </div>

                            <Link
                                href="/contact"
                                className="portfolio-footer-contact-link"
                            >

                                <Mail size={17} />

                                Contact Me

                                <ArrowUpRight size={14} />

                            </Link>

                        </div>

                    </div>

                </div>

                {/* =============================
                    FOOTER BOTTOM
                ============================== */}

                <div className="portfolio-footer-bottom">

                    <div className="portfolio-footer-copyright">

                        <p>

                            © {currentYear} {portfolioProfile.name}.
                            All rights reserved.

                        </p>

                        <p className="portfolio-footer-built">

                            Built with{' '}

                            <span>Laravel</span>

                            {', '}

                            <span>React</span>

                            {' & '}

                            <span>TypeScript</span>.

                        </p>

                    </div>

                    <div className="portfolio-footer-bottom-actions">

                        <span className="portfolio-footer-back-label">

                            Back to top

                        </span>

                        <button
                            type="button"
                            className="portfolio-back-top"
                            onClick={scrollToTop}
                            aria-label="Scroll back to top"
                            title="Back to top"
                        >

                            <ArrowUp size={19} />

                        </button>

                    </div>

                </div>

            </div>

        </footer>
    );
}