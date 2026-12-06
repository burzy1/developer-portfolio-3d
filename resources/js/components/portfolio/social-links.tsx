import {
    Github,
    Linkedin,
    Facebook,
    Instagram,
    Youtube,
    Mail,
    Globe,
    ArrowUpRight,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import type { SocialPlatform } from '@/types/portfolio';
import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';

const socialIcons: Record<SocialPlatform, LucideIcon> = {
    github: Github,
    linkedin: Linkedin,
    facebook: Facebook,
    instagram: Instagram,
    youtube: Youtube,
    email: Mail,
    website: Globe,
};

interface SocialLinksProps {
    showLabels?: boolean;
    platforms?: SocialPlatform[];
}

export default function SocialLinks({
    showLabels = true,
    platforms,
}: SocialLinksProps) {
    const { profile: portfolioProfile } =
    usePortfolioProfile();

    const links = portfolioProfile.socialLinks.filter(
        (link) =>
            !platforms ||
            platforms.includes(link.platform),
    );

    if (links.length === 0) {
        return null;
    }

    return (
        <div className="portfolio-social-links">

            {links.map((link) => {

                const Icon = socialIcons[link.platform];

                return (
                    <a
                        key={link.id}
                        href={link.url}
                        target={
                            link.platform === 'email'
                                ? undefined
                                : '_blank'
                        }
                        rel="noopener noreferrer"
                        className="portfolio-social-link"
                        aria-label={link.label}
                        title={link.label}
                    >

                        <Icon size={20} aria-hidden="true" />

                        {showLabels && (
                            <>
                                <span>{link.label}</span>

                                <ArrowUpRight
                                    size={14}
                                    aria-hidden="true"
                                />
                            </>
                        )}

                    </a>
                );
            })}

        </div>
    );
}