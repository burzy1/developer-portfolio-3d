import { Link } from '@inertiajs/react';

import {
    Users,
    ArrowRight,
} from 'lucide-react';

import SocialLinks from
    '@/components/portfolio/social-links';

/* =========================================
   PROFESSIONAL CONNECTIONS
========================================= */

export default function ProfessionalConnections() {

    return (
        <section
            className="portfolio-section experience-connections-section"
            aria-labelledby="connections-heading"
        >

            <div className="portfolio-container">

                <div className="experience-connections-card">

                    <div className="experience-connections-icon">

                        <Users size={36} />

                    </div>

                    <span className="academics-eyebrow">

                        PROFESSIONAL NETWORK

                    </span>

                    <h2 id="connections-heading">

                        Let's Build{' '}

                        <span className="portfolio-gradient-text">

                            Something Together

                        </span>

                    </h2>

                    <p>

                        Connect with me to explore software
                        development, technical collaboration
                        and professional opportunities.

                    </p>

                    <SocialLinks
                        platforms={['github', 'linkedin']}
                    />

                    <Link
                        href="/projects"
                        className="portfolio-btn-primary"
                    >

                        Explore My Projects

                        <ArrowRight size={18} />

                    </Link>

                </div>

            </div>

        </section>
    );
}