import { useImmersiveMode } from '@/components/portfolio/immersive-mode';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import SocialLinks from '@/components/portfolio/social-links';

import {
    ArrowDown,
    ArrowUpRight,
    Code2,
    Download,
    Layers3,
    Sparkles,
    Terminal,
    UserRound,
} from 'lucide-react';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';
import { useTypewriter } from '@/hooks/use-typewriter';

/* =========================================
   PROFESSIONAL TITLES
========================================= */

const professionalTitles = [
    'Software Engineering Student',
    'Full-Stack Developer',
    'Laravel Developer',
    'AI Integration Enthusiast',
] as const;

/* =========================================
   TECHNOLOGIES
========================================= */

const technologies = [
    'Laravel',
    'PHP',
    'React',
    'TypeScript',
    'MySQL',
    'JavaScript',
];

/* =========================================
   HERO COMPONENT
========================================= */

export default function HeroSection() {
    const immersive = useImmersiveMode();
    const [motionPaused, setMotionPaused] = useState(false);
    const { profile: portfolioProfile } =
    usePortfolioProfile();
    const animatedTitle = useTypewriter(
        professionalTitles,
        {
            typingSpeed: 75,
            deletingSpeed: 40,
            pauseDuration: 2000,
        },
    );

    return (
        <section className="portfolio-hero">

            {/* Decorative Background */}

            <div
                className="hero-background"
                aria-hidden="true"
            >
                <div className="hero-grid-pattern" />
                <div className="hero-glow hero-glow-one" />
                <div className="hero-glow hero-glow-two" />
            </div>

            <div className="portfolio-container hero-container">

                {/* Hero Content */}

                <div className="hero-content">

                    <div className="hero-eyebrow">
                        <Sparkles size={16} />

                        <span>
                            SOFTWARE ENGINEERING & DEVELOPMENT
                        </span>
                    </div>

                    <p className="hero-greeting">
                        Hello, World! 👋
                    </p>

                    <h1 className="hero-title">
                        I'm{' '}

                        <span className="portfolio-gradient-text">
                            {portfolioProfile.name}.
                        </span>
                    </h1>

                    {/* Animated Professional Title */}

                    <div className="hero-role">

                        <span className="sr-only">
                            {professionalTitles.join(', ')}
                        </span>

                        <span aria-hidden="true">
                            {animatedTitle}

                            <span className="hero-cursor">
                                |
                            </span>
                        </span>

                    </div>

                    <p className="hero-description">
                        Software Engineering student and aspiring Full-Stack Developer building secure, scalable web applications and AI-powered solutions.
                    </p>

                    {/* Professional Actions */}

                    <div className="hero-actions">

                       <a
    href="#featured-projects"
    className="portfolio-btn-primary"
>
                            View My Projects
                            <ArrowUpRight size={19} />
                        </a>

                        {portfolioProfile.resumeUrl ? (
                            <a
                                href={portfolioProfile.resumeUrl}
                                className="portfolio-btn-outline"
                                download
                            >
                                <Download size={19} />
                                Download CV
                            </a>
                        ) : (
                            <Link
                                href="/contact"
                                className="portfolio-btn-outline"
                            >
                                Let's Connect
                                <ArrowUpRight size={19} />
                            </Link>
                        )}

                    </div>

                    <SocialLinks />
                    {/* Technology Badges */}

                    <div
                        id="hero-technologies"
                        className="hero-technologies"
                    >

                        <p>TECHNOLOGIES & LEARNING</p>

                        <div className="hero-technology-list">

                            {technologies.map((technology) => (
                                <span
                                    key={technology}
                                    className="hero-technology"
                                >
                                    {technology}
                                </span>
                            ))}

                        </div>

                    </div>

                </div>

                {/* Profile Visual */}

                <div className="hero-visual" onPointerMove={e => { const r=e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--scene-x', `${(e.clientX-r.left-r.width/2)/r.width*12}deg`); e.currentTarget.style.setProperty('--scene-y', `${-(e.clientY-r.top-r.height/2)/r.height*8}deg`); }} onPointerLeave={e => { e.currentTarget.style.removeProperty('--scene-x'); e.currentTarget.style.removeProperty('--scene-y'); }}>
                    {immersive && <div className={`cinematic-workspace ${motionPaused ? "workspace-paused" : ""}`}><img src="/immersive/cinematic-workspace.webp" alt="Cinematic developer workstation with coding monitors and illuminated keyboard" fetchPriority="high"/><div className="cinematic-workspace-caption"><span>01 / DIGITAL WORKSPACE</span><button type="button" aria-pressed={motionPaused} onClick={()=>setMotionPaused(p=>!p)}>{motionPaused ? "Resume motion" : "Pause motion"}</button></div></div>}
                    {immersive && <div className="hero-portrait-overlay"><img src="/immersive/burhan-portrait.webp" alt={portfolioProfile.name}/><div><strong>{portfolioProfile.name}</strong><span>Software Engineering · Full-Stack</span></div></div>}
                    <div className={immersive ? 'cinematic-profile-original' : 'cinematic-profile-classic'}>

                    <div
                        className="hero-profile-ring"
                        aria-hidden="true"
                    />

                    <div className="hero-profile-card">

                        {portfolioProfile.avatar ? (
                            <img
                                src={portfolioProfile.avatar}
                                alt={portfolioProfile.name}
                                className="hero-profile-image"
                                fetchPriority="high"
                            />
                        ) : (
                            <div className="hero-profile-placeholder">

                                <UserRound
                                    size={100}
                                    strokeWidth={1}
                                    aria-hidden="true"
                                />

                                <span>
                                    Profile photograph
                                </span>

                            </div>
                        )}

                        <div className="hero-profile-caption">

                            <h2>
                                {portfolioProfile.name}
                            </h2>

                            <p>
                                {portfolioProfile.headline}
                            </p>

                        </div>

                    </div>

                    {/* Floating Technology Cards */}

                    <div className="hero-floating-card hero-float-one">
                        <Code2 size={23} />

                        <div>
                            <strong>Development</strong>
                            <span>Full-Stack</span>
                        </div>
                    </div>

                    <div className="hero-floating-card hero-float-two">
                        <Layers3 size={23} />

                        <div>
                            <strong>Architecture</strong>
                            <span>Software Design</span>
                        </div>
                    </div>

                    <div className="hero-floating-card hero-float-three">
                        <Terminal size={23} />

                        <div>
                            <strong>Engineering</strong>
                            <span>Problem Solving</span>
                        </div>
                    </div>

                    </div>
                </div>

            </div>

            {/* Scroll Indicator */}

            <a
    href="#technology-stack"
    className="hero-scroll-indicator"
                aria-label="Explore technologies"
            >
                <span>SCROLL TO EXPLORE</span>
                <ArrowDown size={18} />
            </a>

        </section>
    );
}