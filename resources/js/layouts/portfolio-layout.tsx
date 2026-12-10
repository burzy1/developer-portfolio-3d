import PortfolioRouteMorph from '@/components/portfolio/route-morph/route-morph';
import PortfolioMotion from '@/components/portfolio/orbit-motion/motion';
import { WelcomeIntro } from '@/components/portfolio/universe-experience';
import { usePage } from '@inertiajs/react';
import ImmersiveScene from '@/components/portfolio/immersive-scene';
import { useEffect, useState, type ReactNode } from 'react';
import { ImmersiveModeContext } from '@/components/portfolio/immersive-mode';
import { Box } from 'lucide-react';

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
    const { url } = usePage();
    const pathname = url.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
    const showPageScene = !['/', '/privacy-policy', '/terms-and-conditions'].includes(pathname);
    const [immersive, setImmersive] = useState(true);
    useEffect(() => { try { setImmersive(localStorage.getItem('portfolio-immersive') !== 'off'); } catch { /* storage optional */ } }, []);
    function toggleImmersive() { const next = !immersive; setImmersive(next); try { localStorage.setItem('portfolio-immersive', next ? 'on' : 'off'); } catch { /* storage optional */ } }
    return (
        <ImmersiveModeContext.Provider value={immersive}>
        <div className={`portfolio-root portfolio-layout ${immersive ? 'immersive-root' : ''}`}>

            {/* Accessibility Skip Link */}

            <a
                href="#portfolio-main-content"
                className="portfolio-skip-link"
            >
                Skip to main content
            </a>

            {/* Global Navbar */}

            <Navbar />
            <WelcomeIntro />
            <div className="portfolio-container immersive-mode-bar"><button type="button" onClick={toggleImmersive} aria-pressed={immersive}><Box size={15} /> {immersive ? '3D experience on' : '3D experience off'}</button></div>

            {/* Dynamic Page Content */}

            <main
                id="portfolio-main-content"
                className="portfolio-main"
                tabIndex={-1}
            >
                <PortfolioRouteMorph />
                {/* These siblings must use distinct keys so React removes the old scene. */}
                {showPageScene && <ImmersiveScene key={`scene:${pathname}`} />}
                <PortfolioMotion />
                <div className="universe-page-transition" key={`content:${pathname}`}>{children}</div>
            </main>

            {/* Global Footer */}

            <Footer />
            <Phase6Assistant />

        </div>
        </ImmersiveModeContext.Provider>
    );
}
