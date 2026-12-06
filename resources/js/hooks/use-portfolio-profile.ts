import usePortfolioContent from '@/hooks/use-portfolio-content';
import { usePage } from '@inertiajs/react';

import type {
    PortfolioProfile,
    DynamicPortfolioProfile,
} from '@/types/portfolio';

import {
    portfolioProfile,
} from '@/config/portfolio-profile';

/* =========================================
   DYNAMIC PORTFOLIO PROFILE HOOK
========================================= */

interface PortfolioPageProps {
    [key: string]: unknown;

    portfolioProfile?: DynamicPortfolioProfile | null;
}

export default function usePortfolioProfile() {

    const { props } =
        usePage<PortfolioPageProps>();

    const { settings } = usePortfolioContent();

    const dynamicProfile =
        props.portfolioProfile;

    const profile: PortfolioProfile = {

        ...portfolioProfile,

        resumeUrl: settings.resumeUrl,
        availability: settings.availability,

        name:
            dynamicProfile?.name ??
            portfolioProfile.name,

        headline:
            dynamicProfile?.headline ??
            portfolioProfile.headline,

        introduction:
            dynamicProfile?.introduction ??
            portfolioProfile.introduction,

        location:
            dynamicProfile?.location ??
            portfolioProfile.location,

        avatar:
            dynamicProfile?.avatar ??
            portfolioProfile.avatar,

        aboutImage:
            dynamicProfile?.aboutImage ??
            portfolioProfile.aboutImage,

        socialLinks:
            dynamicProfile?.socialLinks ?? [],
    };

    return {

        profile,

        dynamicProfile:
            dynamicProfile ?? null,

        contact: {
            email:
                dynamicProfile?.email ?? null,

            phone:
                dynamicProfile?.phone ?? null,

            phoneDisplay:
                dynamicProfile?.phoneDisplay ?? null,

            whatsapp:
                dynamicProfile?.whatsapp ?? null,

            location:
                profile.location,
        },

        isDynamic:
            Boolean(dynamicProfile),
    };
}