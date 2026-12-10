import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Link, usePage } from '@inertiajs/react';

import {
    Menu,
    X,
    Sun,
    Moon,
    ChevronDown,
    ArrowUpRight,
    UserRound,
    GraduationCap,
    BriefcaseBusiness,
    Trophy,
    Code2,
    FolderCode,
    Award,
    Mail,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import {
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    portfolioGroupedNavigation,
} from '@/config/portfolio-navigation';

import { useAppearance } from '@/hooks/use-appearance';
import { showPortfolioThemeWave } from './theme-wave-batch/reveal';
import type { MouseEvent as ReactMouseEvent } from 'react';
import PortfolioMotionPreference from './motion-preference/control';
import RouteIndicator from './route-indicator';

/* =========================================
   DROPDOWN NAVIGATION ICONS
========================================= */

const navigationIcons: Record<string, LucideIcon> = {
    '/about': UserRound,
    '/education': GraduationCap,
    '/experience': BriefcaseBusiness,
    '/achievements': Trophy,
    '/skills': Code2,
    '/projects': FolderCode,
    '/certifications': Award,
};

/* =========================================
   PROFESSIONAL PORTFOLIO NAVBAR
========================================= */

export default function Navbar() {
    const { settings } = usePortfolioContent();
    const brandName = settings.siteName.endsWith('.dev') ? settings.siteName.slice(0, -4) : settings.siteName;
    const brandSuffix = settings.siteName.endsWith('.dev') ? '.dev' : '';


    const [mobileMenuOpen, setMobileMenuOpen] =
        useState(false);

    const [desktopDropdown, setDesktopDropdown] =
        useState<string | null>(null);

    const [mobileDropdown, setMobileDropdown] =
        useState<string | null>(null);

    const indicatorParent = useRef<HTMLDivElement>(null);

    const navbarRef =
        useRef<HTMLElement | null>(null);

    const mobileToggleRef =
        useRef<HTMLButtonElement | null>(null);

    const { url } = usePage();

    const {
        resolvedAppearance,
        updateAppearance,
    } = useAppearance();

    const isDark =
        resolvedAppearance === 'dark';

    /* =====================================
       THEME SWITCHER
    ===================================== */

    const toggleTheme = (event: ReactMouseEvent<HTMLButtonElement>) => {
        updateAppearance(isDark ? 'light' : 'dark');
        showPortfolioThemeWave(event.currentTarget);
    };

    /* =====================================
       ACTIVE NAVIGATION
    ===================================== */

    const isActive = (href: string): boolean => {

        const currentPath = url.split(/[?#]/)[0];

        if (href === '/') {
            return currentPath === '/';
        }

        return (
            currentPath === href ||
            currentPath.startsWith(`${href}/`)
        );
    };

    /* =====================================
       CLOSE ALL NAVIGATION MENUS
    ===================================== */

    const closeNavigation = () => {

        setDesktopDropdown(null);

        setMobileDropdown(null);

        setMobileMenuOpen(false);
    };

    /* =====================================
       CLOSE NAVIGATION ON ROUTE CHANGE
    ===================================== */

    useEffect(() => {

        const frame = window.requestAnimationFrame(() => {

            setDesktopDropdown(null);

            setMobileDropdown(null);

            setMobileMenuOpen(false);

        });

        return () =>
            window.cancelAnimationFrame(frame);

    }, [url]);

    /* =====================================
       CLICK OUTSIDE & ESCAPE KEY
    ===================================== */

    useEffect(() => {

        const handleOutsideClick = (
            event: PointerEvent,
        ) => {

            if (
                event.target instanceof Node &&
                navbarRef.current &&
                !navbarRef.current.contains(event.target)
            ) {

                setDesktopDropdown(null);

                setMobileDropdown(null);

                setMobileMenuOpen(false);
            }
        };

        const handleEscape = (
            event: KeyboardEvent,
        ) => {

            if (event.key !== 'Escape') {
                return;
            }

            if (desktopDropdown) {

                document
                    .getElementById(
                        `desktop-trigger-${desktopDropdown}`,
                    )
                    ?.focus();

            } else if (mobileMenuOpen) {

                mobileToggleRef.current?.focus();
            }

            setDesktopDropdown(null);

            setMobileDropdown(null);

            setMobileMenuOpen(false);
        };

        document.addEventListener(
            'pointerdown',
            handleOutsideClick,
        );

        document.addEventListener(
            'keydown',
            handleEscape,
        );

        return () => {

            document.removeEventListener(
                'pointerdown',
                handleOutsideClick,
            );

            document.removeEventListener(
                'keydown',
                handleEscape,
            );
        };

    }, [desktopDropdown, mobileMenuOpen]);

    /* =====================================
       RESPONSIVE MENU RESET
    ===================================== */

    useEffect(() => {

        const mediaQuery = window.matchMedia(
            '(max-width: 1024px)',
        );

        const handleResize = () => {

            setDesktopDropdown(null);

            setMobileDropdown(null);

            setMobileMenuOpen(false);
        };

        mediaQuery.addEventListener(
            'change',
            handleResize,
        );

        return () => {

            mediaQuery.removeEventListener(
                'change',
                handleResize,
            );
        };

    }, []);

    return (

        <header
            ref={navbarRef}
            className="portfolio-navbar"
        >

            <div className="portfolio-container portfolio-navbar-inner" ref={indicatorParent}>

                <RouteIndicator parent={indicatorParent} path={url} />

                {/* =============================
                    BRAND
                ============================== */}

                <Link
                    href="/"
                    className="portfolio-brand"
                    onClick={closeNavigation}
                >

                    <span className="portfolio-brand-icon">{brandName.charAt(0).toUpperCase()}</span>

                    <span className="portfolio-brand-name">{brandName}

                        <span className="portfolio-brand-accent">{brandSuffix}</span>

                    </span>

                </Link>

                {/* =============================
                    DESKTOP NAVIGATION
                ============================== */}

                <nav
                    className="portfolio-desktop-nav"
                    aria-label="Main navigation"
                >

                    {portfolioGroupedNavigation.map(
                        (item) => {

                            /* DIRECT LINKS */

                            if (item.type === 'link') {

                                return (

                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeNavigation}
                                        aria-current={
                                            isActive(item.href)
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`portfolio-nav-link ${
                                            isActive(item.href)
                                                ? 'portfolio-nav-active'
                                                : ''
                                        }`}
                                    >

                                        {item.title}

                                    </Link>

                                );
                            }

                            /* DROPDOWN MENU */

                            const isOpen =
                                desktopDropdown === item.id;

                            const groupActive =
                                item.children.some(
                                    (child) =>
                                        isActive(child.href),
                                );

                            return (

                                <div
                                    key={item.id}
                                    className="portfolio-nav-dropdown"
                                >

                                    <button
                                        id={`desktop-trigger-${item.id}`}
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={`desktop-dropdown-${item.id}`}
                                        className={`portfolio-nav-link portfolio-dropdown-trigger ${
                                            groupActive
                                                ? 'portfolio-nav-active'
                                                : ''
                                        }`}
                                        onClick={() =>
                                            setDesktopDropdown(
                                                isOpen
                                                    ? null
                                                    : item.id,
                                            )
                                        }
                                    >

                                        {item.title}

                                        <ChevronDown
                                            size={15}
                                            aria-hidden="true"
                                            className={`portfolio-dropdown-chevron ${
                                                isOpen
                                                    ? 'portfolio-chevron-open'
                                                    : ''
                                            }`}
                                        />

                                    </button>

                                    {/* DROPDOWN CONTENT */}

                                    <div
                                        id={`desktop-dropdown-${item.id}`}
                                        className="portfolio-dropdown-panel"
                                        hidden={!isOpen}
                                    >

                                        <span className="portfolio-dropdown-heading">

                                            {item.title === 'About'
                                                ? 'GET TO KNOW ME'
                                                : 'EXPLORE MY WORK'}

                                        </span>

                                        {item.children.map(
                                            (child) => {

                                                const Icon =
                                                    navigationIcons[
                                                        child.href
                                                    ] ?? Code2;

                                                return (

                                                    <Link
                                                        key={child.href}
                                                        href={child.href}
                                                        onClick={closeNavigation}
                                                        aria-current={
                                                            isActive(
                                                                child.href,
                                                            )
                                                                ? 'page'
                                                                : undefined
                                                        }
                                                        className={`portfolio-dropdown-item ${
                                                            isActive(child.href)
                                                                ? 'portfolio-dropdown-item-active'
                                                                : ''
                                                        }`}
                                                    >

                                                        <div className="portfolio-dropdown-icon">

                                                            <Icon
                                                                size={20}
                                                                aria-hidden="true"
                                                            />

                                                        </div>

                                                        <div className="portfolio-dropdown-text">

                                                            <strong>

                                                                {child.title}

                                                            </strong>

                                                            {child.description && (

                                                                <span>

                                                                    {child.description}

                                                                </span>

                                                            )}

                                                        </div>

                                                        <ArrowUpRight
                                                            size={15}
                                                            className="portfolio-dropdown-arrow"
                                                            aria-hidden="true"
                                                        />

                                                    </Link>

                                                );
                                            },
                                        )}

                                    </div>

                                </div>

                            );
                        },
                    )}

                </nav>

                {/* =============================
                    NAVBAR ACTIONS
                ============================== */}

                <div className="portfolio-navbar-actions">

                    <PortfolioMotionPreference />

                    {/* THEME SWITCH */}

                    <button
                        type="button"
                        className="portfolio-icon-button"
                        onClick={toggleTheme}
                        aria-label={
                            isDark
                                ? 'Switch to light mode'
                                : 'Switch to dark mode'
                        }
                    >

                        {isDark
                            ? <Sun size={19} />
                            : <Moon size={19} />}

                    </button>

                    {/* CONTACT BUTTON */}

                    <Link
                        href="/contact"
                        onClick={closeNavigation}
                        aria-current={
                            isActive('/contact')
                                ? 'page'
                                : undefined
                        }
                        className="portfolio-btn-primary portfolio-nav-contact"
                    >

                        Let's Talk

                        <ArrowUpRight size={16} />

                    </Link>

                    {/* MOBILE MENU TOGGLE */}

                    <button
                        ref={mobileToggleRef}
                        type="button"
                        className="portfolio-icon-button portfolio-mobile-toggle"
                        aria-label={
                            mobileMenuOpen
                                ? 'Close navigation'
                                : 'Open navigation'
                        }
                        aria-expanded={mobileMenuOpen}
                        aria-controls="portfolio-mobile-nav"
                        onClick={() => {

                            setMobileMenuOpen(
                                (previous) => !previous,
                            );

                            setMobileDropdown(null);

                            setDesktopDropdown(null);
                        }}
                    >

                        {mobileMenuOpen
                            ? <X size={23} />
                            : <Menu size={23} />}

                    </button>

                </div>

            </div>

            {/* =============================
                MOBILE NAVIGATION
            ============================== */}

            <nav
                id="portfolio-mobile-nav"
                className="portfolio-mobile-nav"
                aria-label="Mobile navigation"
                hidden={!mobileMenuOpen}
            >

                {portfolioGroupedNavigation.map(
                    (item) => {

                        /* DIRECT MOBILE LINKS */

                        if (item.type === 'link') {

                            return (

                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={closeNavigation}
                                    aria-current={
                                        isActive(item.href)
                                            ? 'page'
                                            : undefined
                                    }
                                    className={`portfolio-mobile-link ${
                                        isActive(item.href)
                                            ? 'portfolio-nav-active'
                                            : ''
                                    }`}
                                >

                                    {item.title}

                                </Link>

                            );
                        }

                        /* MOBILE DROPDOWN */

                        const isOpen =
                            mobileDropdown === item.id;

                        const groupActive =
                            item.children.some(
                                (child) =>
                                    isActive(child.href),
                            );

                        return (

                            <div
                                key={item.id}
                                className="portfolio-mobile-group"
                            >

                                <button
                                    type="button"
                                    className={`portfolio-mobile-link portfolio-mobile-group-trigger ${
                                        groupActive
                                            ? 'portfolio-nav-active'
                                            : ''
                                    }`}
                                    aria-expanded={isOpen}
                                    aria-controls={`mobile-dropdown-${item.id}`}
                                    onClick={() =>
                                        setMobileDropdown(
                                            isOpen
                                                ? null
                                                : item.id,
                                        )
                                    }
                                >

                                    {item.title}

                                    <ChevronDown
                                        size={17}
                                        aria-hidden="true"
                                        className={`portfolio-dropdown-chevron ${
                                            isOpen
                                                ? 'portfolio-chevron-open'
                                                : ''
                                        }`}
                                    />

                                </button>

                                <div
                                    id={`mobile-dropdown-${item.id}`}
                                    className="portfolio-mobile-dropdown"
                                    hidden={!isOpen}
                                >

                                    {item.children.map(
                                        (child) => {

                                            const Icon =
                                                navigationIcons[
                                                    child.href
                                                ] ?? Code2;

                                            return (

                                                <Link
                                                    key={child.href}
                                                    href={child.href}
                                                    onClick={closeNavigation}
                                                    aria-current={
                                                        isActive(child.href)
                                                            ? 'page'
                                                            : undefined
                                                    }
                                                    className={`portfolio-mobile-child ${
                                                        isActive(child.href)
                                                            ? 'portfolio-dropdown-item-active'
                                                            : ''
                                                    }`}
                                                >

                                                    <Icon size={18} />

                                                    <span>

                                                        {child.title}

                                                    </span>

                                                </Link>

                                            );
                                        },
                                    )}

                                </div>

                            </div>

                        );
                    },
                )}

                {/* MOBILE CONTACT BUTTON */}

                <Link
                    href="/contact"
                    onClick={closeNavigation}
                    aria-current={
                        isActive('/contact')
                            ? 'page'
                            : undefined
                    }
                    className="portfolio-btn-primary portfolio-mobile-contact"
                >

                    <Mail size={18} />

                    Let's Talk

                    <ArrowUpRight size={16} />

                </Link>

            </nav>

        </header>

    );
}