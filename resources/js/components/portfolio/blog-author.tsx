import { Link } from '@inertiajs/react';

import {
    UserRound,
    ArrowUpRight,
    Github,
    Linkedin,
} from 'lucide-react';


import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';
/* =========================================
   ARTICLE AUTHOR PROFILE
========================================= */

export default function BlogAuthor() {
    const { profile: portfolioProfile } =
        usePortfolioProfile();

    const github = portfolioProfile.socialLinks.find(
        (link) => link.platform === 'github',
    );

    const linkedin = portfolioProfile.socialLinks.find(
        (link) => link.platform === 'linkedin',
    );

    return (
        <section
            className="blog-author-card"
            aria-label="About the author"
        >

            <div className="blog-author-avatar">

                {portfolioProfile.avatar ? (

                    <img
                        src={portfolioProfile.avatar}
                        alt={portfolioProfile.name}
                        loading="lazy"
                    />

                ) : (

                    <UserRound size={42} />

                )}

            </div>

            <div className="blog-author-content">

                <span className="blog-author-label">

                    ABOUT THE AUTHOR

                </span>

                <h2>{portfolioProfile.name}</h2>

                <strong>

                    {portfolioProfile.headline}

                </strong>

                <p>

                    {portfolioProfile.introduction}

                </p>

                <div className="blog-author-actions">

                    <Link
                        href="/about"
                        className="portfolio-btn-outline"
                    >

                        About Me

                        <ArrowUpRight size={16} />

                    </Link>

                    {github && (

                        <a
                            href={github.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub profile"
                        >

                            <Github size={21} />

                        </a>

                    )}

                    {linkedin && (

                        <a
                            href={linkedin.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn profile"
                        >

                            <Linkedin size={21} />

                        </a>

                    )}

                </div>

            </div>

        </section>
    );
}