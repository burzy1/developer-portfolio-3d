import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Link } from '@inertiajs/react';

import {
    MapPin,
    Globe,
    CheckCircle2,
    BriefcaseBusiness,
    ShieldCheck,
    Github,
    Linkedin,
    ArrowUpRight,
} from 'lucide-react';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';

/* =========================================
   PROFESSIONAL CONTACT SIDEBAR
========================================= */

export default function ContactSidebar() {
    const { opportunities: contactOpportunities } = usePortfolioContent();

    const {
        profile: portfolioProfile,
        contact: portfolioContact,
    } = usePortfolioProfile();


    const github = portfolioProfile.socialLinks.find(
        (link) => link.platform === 'github',
    );

    const linkedin = portfolioProfile.socialLinks.find(
        (link) => link.platform === 'linkedin',
    );

    return (
        <aside className="contact-sidebar">

            {/* LOCATION */}

            <article className="contact-sidebar-card">

                <div className="contact-sidebar-icon">

                    <MapPin size={26} />

                </div>

                <h3>My Location</h3>

                <strong>

                    {portfolioContact.location}

                </strong>

                <p>

                    Based in Pakistan and open to
                    discussing local and international
                    collaboration opportunities.

                </p>

                <div className="contact-location-note">

                    <Globe size={17} />

                    Remote collaboration

                </div>

            </article>

            {/* PROFESSIONAL OPPORTUNITIES */}

            <article className="contact-sidebar-card">

                <div className="contact-sidebar-icon">

                    <BriefcaseBusiness size={26} />

                </div>

                <h3>Let's Discuss</h3>

                <p>

                    I'm interested in connecting
                    regarding the following areas.

                </p>

                <ul className="contact-opportunities">

                    {contactOpportunities.map(
                        (opportunity) => (

                            <li key={opportunity.id}>

                                <CheckCircle2 size={17} />

                                <span>{opportunity.title}</span>

                            </li>

                        ),
                    )}

                </ul>

                <Link
                    href="/services"
                    className="contact-sidebar-link"
                >

                    Explore My Services

                    <ArrowUpRight size={17} />

                </Link>

            </article>

            {/* PROFESSIONAL SOCIAL LINKS */}

            <article className="contact-sidebar-card">

                <h3>Professional Profiles</h3>

                <p>

                    Explore my development work and
                    professional journey.

                </p>

                <div className="contact-profile-links">

                    {github && (

                        <a
                            href={github.url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >

                            <Github size={21} />

                            <span>GitHub Profile</span>

                            <ArrowUpRight size={16} />

                        </a>

                    )}

                    {linkedin && (

                        <a
                            href={linkedin.url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >

                            <Linkedin size={21} />

                            <span>LinkedIn Profile</span>

                            <ArrowUpRight size={16} />

                        </a>

                    )}

                </div>

            </article>

            {/* PRIVACY INFORMATION */}

            <article className="contact-sidebar-card">

                <div className="contact-sidebar-icon">

                    <ShieldCheck size={26} />

                </div>

                <h3>Contact Privacy</h3>

                <p>

                    Your form information is prepared
                    locally in your browser. You choose
                    whether to continue through email
                    or WhatsApp.

                </p>

                <p>

                    Please avoid including passwords,
                    payment details or other sensitive
                    information in your inquiry.

                </p>

            </article>

        </aside>
    );
}