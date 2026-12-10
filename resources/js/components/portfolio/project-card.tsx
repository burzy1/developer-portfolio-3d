import { Link } from '@inertiajs/react';
import { handleQuizoraTransition, isQuizoraCover, useQuizoraCover } from './cover-transition/quizora';
import { ArrowUpRight, Github, Globe, Smartphone, Monitor, BrainCircuit, Layers, Star, ExternalLink } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PortfolioProject, ProjectCategory, ProjectStatus } from '@/types/portfolio';
import { projectCategories } from '@/config/portfolio-projects';

interface ProjectCardProps {
    project: PortfolioProject;
    animateCover?: boolean;
}

const projectIcons: Record<ProjectCategory, LucideIcon> = {
    web: Globe, mobile: Smartphone, desktop: Monitor, ai: BrainCircuit, other: Layers,
};

const statusLabels: Record<ProjectStatus, string> = {
    completed: 'Completed', 'in-development': 'In Development', planned: 'Planned',
};

export default function ProjectCard({ project, animateCover = false }: ProjectCardProps) {
    const quizoraCover = animateCover && isQuizoraCover(project.slug, project.image, project.title);
    const coverMotion = useQuizoraCover(quizoraCover);
    const Icon = projectIcons[project.category];
    const categoryLabel = projectCategories.find((category) => category.value === project.category)?.label;

    return (
        <article className="project-card" onPointerMove={e => {const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--card-y',`${(e.clientX-r.left-r.width/2)/r.width*9}deg`);e.currentTarget.style.setProperty('--card-x',`${-(e.clientY-r.top-r.height/2)/r.height*7}deg`);}} onPointerLeave={e => {e.currentTarget.style.removeProperty('--card-y');e.currentTarget.style.removeProperty('--card-x');}}>
            <div className="project-image-wrapper" data-quizora-cover={quizoraCover || undefined}>
                {project.image ? (
                    <img src={project.image} alt={`${project.title} screenshot`} className="project-image" loading="lazy" decoding="async" />
                ) : (
                    <div className="project-image-placeholder">
                        <Icon size={60} strokeWidth={1.3} aria-hidden="true" />
                        <span>Project Screenshot</span>
                    </div>
                )}
                {project.featured && <span className="project-featured"><Star size={13} /> Featured</span>}
            </div>
            <div className="project-content">
                <div className="project-meta">
                    <span className="project-category">{categoryLabel}</span>
                    <span className={`project-status project-status-${project.status}`}>
                        <span className="project-status-dot" />{statusLabels[project.status]}
                    </span>
                </div>
                <h3>{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <div className="project-technologies">
                    {project.technologies.slice(0, 5).map((technology) => (
                        <span key={technology.name} className="project-technology">{technology.name}</span>
                    ))}
                    {project.technologies.length > 5 && <span className="project-technology">+{project.technologies.length - 5} more</span>}
                </div>
                <div className="project-actions">
                    {project.isPlaceholder ? (
                        <span className="project-placeholder-label">Sample Project</span>
                    ) : (
                        <Link href={`/projects/${project.slug}`} className="project-details-link" viewTransition={coverMotion ? handleQuizoraTransition : false}>View Case Study<ArrowUpRight size={17} /></Link>
                    )}
                    <div className="project-external-links">
                        {project.githubUrl && (
                            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="project-action-icon" aria-label={`${project.title} GitHub repository`} title="GitHub Repository"><Github size={19} /></a>
                        )}
                        {project.liveUrl && (
                            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="project-action-icon" aria-label={`${project.title} live demo`} title="Live Demo"><ExternalLink size={19} /></a>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
