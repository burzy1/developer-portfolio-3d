import type { ReactNode } from 'react';

import Navbar from '@/components/portfolio/navbar';
import Footer from '@/components/portfolio/footer';
import Phase6Assistant from '@/components/portfolio/phase6-assistant';

/* =========================================
   PORTFOLIO LAYOUT PROPS
========================================= */

interface PortfolioLayoutProps {
    children: ReactNode;
}

/* =========================================
   PUBLIC PORTFOLIO LAYOUT
========================================= */

export default function PortfolioLayout({
    children,
}: PortfolioLayoutProps) {
    return (
        <div className="portfolio-root portfolio-layout">

            {/* Accessibility Skip Link */}

            <a
                href="#portfolio-main-content"
                className="portfolio-skip-link"
            >
                Skip to main content
            </a>

            {/* Global Navbar */}

            <Navbar />

            {/* Dynamic Page Content */}

            <main
                id="portfolio-main-content"
                className="portfolio-main"
                tabIndex={-1}
            >
                {children}
            </main>

            {/* Global Footer */}

            <Footer />
            <Phase6Assistant />

        </div>
    );
}