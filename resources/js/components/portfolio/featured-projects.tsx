import { useState } from 'react';
import { FeaturedRibbon } from '@/components/portfolio/final-project-motion/project-motion';
import { Link } from '@inertiajs/react';
import { Layers, ArrowRight, FolderOpen } from 'lucide-react';
import ProjectCard from '@/components/portfolio/project-card';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';
import { projectCategories } from '@/config/portfolio-projects';
import type { ProjectCategory } from '@/types/portfolio';

export default function FeaturedProjects() {
    const { featuredProjects } = usePortfolioProjects();
    const [activeCategory, setActiveCategory] = useState<ProjectCategory | 'all'>('all');

    const availableCategories = projectCategories.filter(
        (category) => category.value === 'all' || featuredProjects.some(
            (project) => project.category === category.value,
        ),
    );
    const matchingProjects = activeCategory === 'all'
        ? featuredProjects
        : featuredProjects.filter((project) => project.category === activeCategory);

    const filteredProjects = matchingProjects.slice(0, 3);

    const getCategoryCount = (category: ProjectCategory | 'all'): number =>
        category === 'all' ? featuredProjects.length : featuredProjects.filter(
            (project) => project.category === category,
        ).length;

    return (
        <section id="featured-projects" className="portfolio-section projects-section" aria-labelledby="projects-heading">
            <div className="portfolio-container">
                <div className="projects-heading">
                    <span className="projects-eyebrow"><Layers size={16} /> MY DEVELOPMENT PORTFOLIO</span>
                    <h2 id="projects-heading">Featured{' '}<span className="portfolio-gradient-text">Projects</span></h2>
                    <p>Exploring ideas, solving problems and transforming technical knowledge into practical software applications.</p>
                </div>
                <div className="projects-filters" role="group" aria-label="Filter featured projects">
                    {availableCategories.map((category) => (
                        <button key={category.value} type="button" onClick={() => setActiveCategory(category.value)}
                            aria-pressed={activeCategory === category.value}
                            className={`projects-filter ${activeCategory === category.value ? 'projects-filter-active' : ''}`}>
                            {category.label}<span>{getCategoryCount(category.value)}</span>
                        </button>
                    ))}
                </div>
                <p className="projects-results" aria-live="polite">Showing {filteredProjects.length} of{' '}{matchingProjects.length} matching featured projects</p>
                <FeaturedRibbon count={filteredProjects.length} />
                {filteredProjects.length > 0 ? (
                    <div className="projects-grid home-featured-grid">
                        {filteredProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
                    </div>
                ) : (
                    <div className="projects-empty">
                        <FolderOpen size={48} strokeWidth={1.4} />
                        <h3>No Projects Available</h3>
                        <p>Projects will be added to this section soon.</p>
                    </div>
                )}
                <div className="projects-bottom">
                    <p>Discover more applications, software solutions and development case studies.</p>
                    <Link href="/projects" className="portfolio-btn-primary">View All Projects<ArrowRight size={18} /></Link>
                </div>
            </div>
        </section>
    );
}
