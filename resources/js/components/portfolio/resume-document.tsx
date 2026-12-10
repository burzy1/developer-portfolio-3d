import usePortfolioContent from '@/hooks/use-portfolio-content';
import ResumeLoupe from '@/components/portfolio/skills-resume-motion-batch/resume-loupe';
import { Link } from '@inertiajs/react';

import {
    MapPin,
    Github,
    Linkedin,
    GraduationCap,
    Code2,
    BriefcaseBusiness,
    Award,
    Trophy,
    UserRound,
    Target,
    Layers,
} from 'lucide-react';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';

import usePortfolioEducation from
    '@/hooks/use-portfolio-education';

import usePortfolioProjects from
    '@/hooks/use-portfolio-projects';
import usePortfolioCertifications from
    '@/hooks/use-portfolio-certifications';

import type {
    PortfolioCertification,
} from '@/types/portfolio';

import {
    formatExperienceDate,
    getExperiencePeriod,
    experienceTypeLabels,
} from '@/utils/portfolio/experience';

/* =========================================
   DYNAMIC RESUME DOCUMENT
========================================= */

export default function ResumeDocument() {
    const { resume: portfolioResume, experiences: portfolioExperience, achievements: portfolioAchievements } = usePortfolioContent();


    /* =====================================
       DYNAMIC PORTFOLIO DATA
    ===================================== */

    const { profile: portfolioProfile } = usePortfolioProfile();
    const { education: portfolioEducation } = usePortfolioEducation();
    const { projects: portfolioProjects } = usePortfolioProjects();
    const { certifications: portfolioCertifications } = usePortfolioCertifications();

    if (!portfolioResume) return null;

    /* =====================================
       PROFESSIONAL SOCIAL LINKS
    ===================================== */

    const github = portfolioProfile.socialLinks?.find(
        (link) => link.platform === 'github',
    );

    const linkedin = portfolioProfile.socialLinks?.find(
        (link) => link.platform === 'linkedin',
    );

    /* =====================================
       SELECTED PROJECTS
    ===================================== */

    const selectedProjects = portfolioProjects.filter(
        (project) =>
            !project.isPlaceholder &&
            portfolioResume.featuredProjectSlugs.includes(
                project.slug,
            ),
    );

    /* =====================================
       CERTIFICATIONS
    ===================================== */

    const certifications: PortfolioCertification[] =
    portfolioCertifications.filter(
        (certification: PortfolioCertification) =>
            !certification.isPlaceholder,
    );

    /* =====================================
       DEVELOPMENT EXPERIENCE
    ===================================== */

    const experiences = portfolioExperience.filter(
        (experience) =>
            !experience.isPlaceholder &&
            experience.featured,
    );

    /* =====================================
       FORMAL ACHIEVEMENTS
    ===================================== */

    const achievements = portfolioAchievements.filter(
        (achievement) =>
            !achievement.isPlaceholder &&
            achievement.type === 'achievement' &&
            achievement.status === 'completed',
    );

    return (
        <section className="portfolio-section resume-document-section">

            <div className="portfolio-container">

                <article
                    id="portfolio-resume-document"
                    className="resume-document"
                >

                    {/* =========================
                       RESUME HEADER
                    ========================== */}

                    <header className="resume-document-header">

                        <h2>

                            {portfolioProfile.name}

                        </h2>

                        <p className="resume-headline">

                            {portfolioResume.headline}

                        </p>

                        <div className="resume-contact-information">

                            <span>

                                <MapPin size={16} />

                                {portfolioProfile.location}

                            </span>

                            {github && (

                                <a
                                    href={github.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >

                                    <Github size={16} />

                                    {github.url.replace(
                                        /^https?:\/\//,
                                        '',
                                    )}

                                </a>

                            )}

                            {linkedin && (

                                <a
                                    href={linkedin.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >

                                    <Linkedin size={16} />

                                    LinkedIn Profile

                                </a>

                            )}

                        </div>

                    </header>

                    <ResumeLoupe />

                    {/* =========================
                       PROFESSIONAL SUMMARY
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <UserRound size={21} />

                            Professional Summary

                        </h3>

                        <p>

                            {portfolioResume.professionalSummary}

                        </p>

                    </section>

                    {/* =========================
                       CAREER OBJECTIVE
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <Target size={21} />

                            Career Objective

                        </h3>

                        <p>

                            {portfolioResume.careerObjective}

                        </p>

                    </section>

                    {/* =========================
                       TECHNICAL SKILLS
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <Code2 size={21} />

                            Technical Skills

                        </h3>

                        <div className="resume-skill-groups">

                            {portfolioResume.skillGroups.map(
                                (group) => (

                                    <div
                                        key={group.id}
                                        className="resume-skill-row"
                                    >

                                        <strong>

                                            {group.title}

                                        </strong>

                                        <p>

                                            {group.skills.join(', ')}

                                        </p>

                                    </div>

                                ),
                            )}

                        </div>

                    </section>

                    {/* =========================
                       FEATURED PROJECTS
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <Layers size={21} />

                            Selected Projects

                        </h3>

                        <div className="resume-record-list">

                            {selectedProjects.map((project) => (

                                <article
                                    key={project.id}
                                    className="resume-record"
                                >

                                    <div className="resume-record-header">

                                        <h4>

                                            <Link
                                                href={`/projects/${project.slug}`}
                                            >

                                                {project.title}

                                            </Link>

                                        </h4>

                                        <span>

                                            {project.status === 'completed'
                                                ? 'Completed'
                                                : project.status === 'planned'
                                                    ? 'Planned'
                                                    : 'In Development'}

                                        </span>

                                    </div>

                                    <p>

                                        {project.description}

                                    </p>

                                    <p className="resume-technologies">

                                        <strong>
                                            Technologies:
                                        </strong>

                                        {' '}

                                        {project.technologies
                                            .map(
                                                (technology) =>
                                                    technology.name,
                                            )
                                            .join(', ')}

                                    </p>

                                    {project.githubUrl && (

                                        <a
                                            href={project.githubUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="resume-external-link"
                                        >

                                            View Source Code

                                        </a>

                                    )}

                                </article>

                            ))}

                        </div>

                        {portfolioResume.additionalProjects.length > 0 && (

                            <div className="resume-additional-projects">

                                <h4>Additional Projects</h4>

                                <ul>

                                    {portfolioResume.additionalProjects.map(
                                        (project) => (

                                            <li key={project}>

                                                {project}

                                            </li>

                                        ),
                                    )}

                                </ul>

                            </div>

                        )}

                    </section>

                    {/* =========================
                       DEVELOPMENT EXPERIENCE
                    ========================== */}

                    {experiences.length > 0 && (

                        <section className="resume-content-section">

                            <h3 className="resume-section-heading">

                                <BriefcaseBusiness size={21} />

                                Development Experience

                            </h3>

                            <div className="resume-record-list">

                                {experiences.map((experience) => {

                                    const period = getExperiencePeriod(
                                        experience.startDate,
                                        experience.endDate,
                                        experience.status,
                                    );

                                    return (

                                        <article
                                            key={experience.id}
                                            className="resume-record"
                                        >

                                            <h4>

                                                {experience.title}

                                            </h4>

                                            <p className="resume-record-subtitle">

                                                {experience.organization}

                                                {' · '}

                                                {experienceTypeLabels[
                                                    experience.type
                                                ]}

                                            </p>

                                            {period && (

                                                <p>

                                                    {period}

                                                </p>

                                            )}

                                            <p>

                                                {experience.description}

                                            </p>

                                        </article>

                                    );
                                })}

                            </div>

                        </section>

                    )}

                    {/* =========================
                       EDUCATION
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <GraduationCap size={21} />

                            Education

                        </h3>

                        <div className="resume-record-list">

                            {portfolioEducation.map((education) => (

                                <article
                                    key={education.id}
                                    className="resume-record"
                                >

                                    <div className="resume-record-header">

                                        <h4>

                                            {education.qualification}

                                        </h4>

                                        <span>

                                            {education.startYear
                                                ? `${education.startYear} — `
                                                : ''}

                                            {education.endYear ?? 'Present'}

                                            {education.status === 'in-progress' &&
                                                education.endYear
                                                ? ' (Expected)'
                                                : ''}

                                        </span>

                                    </div>

                                    <p className="resume-record-subtitle">

                                        {education.institution}

                                    </p>

                                    {education.board && (

                                        <p>

                                            {education.board}

                                        </p>

                                    )}

                                    {education.semester !== null && (

                                        <p>

                                            Current Semester:{' '}

                                            {education.semester}

                                        </p>

                                    )}

                                </article>

                            ))}

                        </div>

                    </section>

                    {/* =========================
                       CERTIFICATIONS
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <Award size={21} />

                            Certifications & Learning

                        </h3>

                        <div className="resume-record-list">

                            {certifications.map((certification) => (

                                <article
                                    key={certification.id}
                                    className="resume-record"
                                >

                                    <div className="resume-record-header">

                                        <h4>

                                            {certification.slug ===
                                                'azure-ai-fundamentals'
                                                ? 'Azure AI Fundamentals'
                                                : certification.title}

                                        </h4>

                                        <span>

                                            {formatExperienceDate(
                                                certification.issueDate,
                                            )}

                                        </span>

                                    </div>

                                    <p className="resume-record-subtitle">

                                        {certification.issuer}

                                    </p>

                                    {certification.credentialUrl && (

                                        <a
                                            href={certification.credentialUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="resume-external-link"
                                        >

                                            View Credential

                                        </a>

                                    )}

                                </article>

                            ))}

                        </div>

                    </section>

                    {/* =========================
                       FORMAL ACHIEVEMENTS
                    ========================== */}

                    {achievements.length > 0 && (

                        <section className="resume-content-section">

                            <h3 className="resume-section-heading">

                                <Trophy size={21} />

                                Achievements & Awards

                            </h3>

                            <div className="resume-record-list">

                                {achievements.map((achievement) => (

                                    <article
                                        key={achievement.id}
                                        className="resume-record"
                                    >

                                        <h4>

                                            {achievement.title}

                                        </h4>

                                        <p>

                                            {achievement.description}

                                        </p>

                                    </article>

                                ))}

                            </div>

                        </section>

                    )}

                    {/* =========================
                       SOFT SKILLS
                    ========================== */}

                    <section className="resume-content-section">

                        <h3 className="resume-section-heading">

                            <UserRound size={21} />

                            Professional Soft Skills

                        </h3>

                        <div className="resume-soft-skills">

                            {portfolioResume.softSkills.map(
                                (skill) => (

                                    <span key={skill}>

                                        {skill}

                                    </span>

                                ),
                            )}

                        </div>

                    </section>

                </article>

            </div>

        </section>
    );
}