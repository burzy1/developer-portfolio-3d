import type {
    PortfolioNavItem,
    PortfolioNavigationEntry,
} from '@/types/portfolio';

/* =========================================
   ALL PORTFOLIO NAVIGATION LINKS

   Used by the Footer and other components.
========================================= */

export const portfolioNavigation: PortfolioNavItem[] = [
    {
        title: 'Home',
        href: '/',
    },

    {
        title: 'About',
        href: '/about',
        description: 'My professional background',
    },

    {
        title: 'Skills',
        href: '/skills',
        description: 'Technical skills and technologies',
    },

    {
        title: 'Projects',
        href: '/projects',
        description: 'Software development projects',
    },

    {
        title: 'Certificates',
        href: '/certifications',
        description: 'Professional learning credentials',
    },

    {
        title: 'Education',
        href: '/education',
        description: 'Academic background and educational journey',
    },

    {
        title: 'Experience',
        href: '/experience',
        description: 'Professional and development experience',
    },

    {
        title: 'Achievements',
        href: '/achievements',
        description: 'Professional achievements and development milestones',
    },

    {
        title: 'Services',
        href: '/services',
        description: 'Software development services and technical solutions',
    },

    {
        title: 'Resume',
        href: '/resume',
        description: 'Professional resume and qualifications',
    },

    {
        title: 'Blog',
        href: '/blog',
        description: 'Technical articles and development insights',
    },

    { title: 'Developer Insights', href: '/insights', description: 'Public repository statistics' },
    {
        title: 'Contact',
        href: '/contact',
        description: 'Professional inquiries and collaborations',
    },
];

/* =========================================
   NAVIGATION LOOKUP
========================================= */

function getNavigationItem(
    href: string,
    customTitle?: string,
): PortfolioNavItem {

    const item = portfolioNavigation.find(
        (navigation) => navigation.href === href,
    );

    if (!item) {
        throw new Error(
            `Navigation item not found: ${href}`,
        );
    }

    return {
        ...item,

        title: customTitle ?? item.title,
    };
}

/* =========================================
   GROUPED NAVBAR NAVIGATION
========================================= */

export const portfolioGroupedNavigation:
    PortfolioNavigationEntry[] = [

    /* HOME */

    {
        type: 'link',

        title: 'Home',

        href: '/',
    },

    /* ABOUT DROPDOWN */

    {
        type: 'dropdown',

        id: 'about',

        title: 'About',

        children: [
            getNavigationItem('/about', 'About Me'),

            getNavigationItem('/education'),

            getNavigationItem('/experience'),

            getNavigationItem('/achievements'),
        ],
    },

    { type: 'link', title: 'Projects', href: '/projects' },

    /* EXPERTISE DROPDOWN */

    {
        type: 'dropdown',

        id: 'portfolio',

        title: 'Expertise',

        children: [
            getNavigationItem(
                '/skills',
                'Skills & Technologies',
            ),

            getNavigationItem('/services'),
            getNavigationItem('/insights'),

            getNavigationItem(
                '/certifications',
                'Certifications',
            ),
        ],
    },


    /* RESUME */

    {
        type: 'link',

        title: 'Resume',

        href: '/resume',
    },

    /* BLOG */

    {
        type: 'link',

        title: 'Blog',

        href: '/blog',
    },

];