import { UniverseHub, TechnologyHolograms, EngineeringRoadmap } from '@/components/portfolio/universe-experience';
import ImmersiveScene from '@/components/portfolio/immersive-scene';
import ImmersiveAiLab from '@/components/portfolio/immersive-ai-lab';
import { Head } from '@inertiajs/react';

import HeroSection from '@/components/portfolio/hero-section';
import TechnologyStack from '@/components/portfolio/technology-stack';
import ProfessionalStatistics from '@/components/portfolio/professional-statistics';
import AboutSection from '@/components/portfolio/about-section';
import FeaturedProjects from '@/components/portfolio/featured-projects';
import CertificationsSection from '@/components/portfolio/certifications-section';
import EducationSection from '@/components/portfolio/education-section';

export default function Home() {
    return (
        <>
            <Head title="Home">

                <meta
                    name="description"
                    content="Burhan Ahmad — Software Engineering student and developer. Explore my projects, technologies, professional achievements and software development journey."
                />

            </Head>

            <HeroSection />
            <ImmersiveScene />
            <UniverseHub />

            <FeaturedProjects />

            <ProfessionalStatistics />

            <TechnologyStack preview />
            <TechnologyHolograms />

            <ImmersiveAiLab />

            <AboutSection />

            <CertificationsSection />

            <EducationSection />
            <EngineeringRoadmap />

        </>
    );
}