
export interface PortfolioNavItem {
    title: string;
    href: string;
    description?: string;
    external?: boolean;
}

/* Social Media Platform */

export type SocialPlatform =
    | 'github'
    | 'linkedin'
    | 'facebook'
    | 'instagram'
    | 'youtube'
    | 'email'
    | 'website';

/* Social Media Link */

export interface SocialLink {
    id: number;
    platform: SocialPlatform;
    label: string;
    url: string;
}

/* Professional Availability */

export type AvailabilityStatus =
    | 'available'
    | 'busy'
    | 'unavailable';

/* Professional Profile */

export interface PortfolioProfile {
    name: string;
    headline: string;
    introduction: string;
    location: string;
    avatar: string | null;
    aboutImage: string | null;
    resumeUrl: string | null;
    availability: AvailabilityStatus;
    socialLinks: SocialLink[];
}

/* Section Heading */

export interface SectionHeadingProps {
    title: string;
    subtitle?: string;
    description?: string;
    align?: 'left' | 'center';
}

/* Portfolio Statistics */

export interface PortfolioStat {
    id: number;
    label: string;
    value: number;
    suffix?: string;
}

/* =========================================
   TECHNOLOGY STACK TYPES
========================================= */

export type TechnologyCategory =
    | 'languages'
    | 'frameworks'
    | 'databases'
    | 'tools'
    | 'ai';

export type TechnologyStatus =
    | 'practicing'
    | 'learning';

export interface Technology {
    id: number;
    name: string;
    description: string;
    category: TechnologyCategory;
    icon: string;
    color: string;
    status: TechnologyStatus;
}

export interface TechnologyCategoryItem {
    label: string;
    value: TechnologyCategory | 'all';
}

/* =========================================
   ABOUT ME TYPES
========================================= */

export interface AboutDetail {
    id: number;
    label: string;
    value: string;
    icon: string;
}

export interface ProfessionalSpecialization {
    id: number;
    title: string;
    description: string;
    icon: string;
}

export interface PortfolioAbout {
    heading: string;
    paragraphs: string[];
    careerObjective: string;
    details: AboutDetail[];
    specializations: ProfessionalSpecialization[];
}

/* =========================================
   PORTFOLIO PROJECT TYPES
========================================= */

export type ProjectCategory =
    | 'web'
    | 'mobile'
    | 'desktop'
    | 'ai'
    | 'other';

export type ProjectStatus =
    | 'completed'
    | 'in-development'
    | 'planned';

export interface ProjectTechnology {
    name: string;
}

export interface PortfolioProject {
    id: number;
    title: string;
    slug: string;
    description: string;
    category: ProjectCategory;
    status: ProjectStatus;
    image: string | null;
    technologies: ProjectTechnology[];
    githubUrl: string | null;
    liveUrl: string | null;
    featured: boolean;
    isPlaceholder: boolean;
}

export interface ProjectCategoryItem {
    label: string;
    value: ProjectCategory | 'all';
}

/* =========================================
   CERTIFICATION TYPES
========================================= */

export type CertificationCategory =
    | 'development'
    | 'ai'
    | 'database'
    | 'cloud'
    | 'professional'
    | 'other';

export interface PortfolioCertification {
    id: number;
    title: string;
    slug: string;
    issuer: string;
    description: string;
    category: CertificationCategory;
    image: string | null;
    issueDate: string | null;
    expirationDate: string | null;
    credentialId: string | null;
    credentialUrl: string | null;
    skills: string[];
    issuerLogo: string | null;
    featured: boolean;
    isPlaceholder: boolean;
}

export interface CertificationCategoryItem {
    label: string;
    value: CertificationCategory | 'all';
}

/* =========================================
   EDUCATION TYPES
========================================= */

export type EducationLevel =
    | 'matriculation'
    | 'intermediate'
    | 'bachelor'
    | 'master'
    | 'doctorate'
    | 'other';

export type EducationStatus =
    | 'completed'
    | 'in-progress'
    | 'planned';

export type EducationResultType =
    | 'marks'
    | 'gpa'
    | 'cgpa';

export interface EducationResult {
    type: EducationResultType;
    obtained: number;
    total: number;
}

export interface PortfolioEducation {
    id: number;
    level: EducationLevel;

    qualification: string;
    institution: string;

    board: string | null;
    location: string;

    fieldOfStudy: string;

    startYear: number | null;
    endYear: number | null;

    status: EducationStatus;

    semester: number | null;
    totalSemesters: number | null;

    result: EducationResult | null;

    logo: string | null;

    description: string;

    coursework: string[];
    achievements: string[];
}

/* =========================================
   PUBLIC PAGE TYPES
========================================= */

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

export interface PageHeaderProps {
    title: string;
    highlightedTitle?: string;
    eyebrow?: string;
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
}

/* =========================================
   DEVELOPMENT PHILOSOPHY TYPES
========================================= */

export interface DevelopmentPrinciple {
    id: number;
    title: string;
    description: string;
    icon: string;
}

/* =========================================
   PROFESSIONAL SKILLS TYPES
========================================= */

export interface TechnicalCompetency {
    id: number;
    title: string;
    description: string;
    icon: string;
    skills: string[];
}

/* =========================================
   LEARNING ROADMAP TYPES
========================================= */

export type LearningStatus =
    | 'completed'
    | 'in-progress'
    | 'planned';

export interface LearningMilestone {
    id: number;
    title: string;
    description: string;
    status: LearningStatus;
    technologies: string[];
    icon: string;
}

/* =========================================
   PROJECT CASE STUDY TYPES
========================================= */

export interface ProjectFeature {
    id: number;
    title: string;
    description: string;
    icon: string;
}

export interface ProjectArchitectureLayer {
    id: number;
    title: string;
    description: string;
    technologies: string[];
}

export interface ProjectChallenge {
    id: number;
    challenge: string;
    solution: string;
}

export interface ProjectScreenshot {
    id: number;
    image: string;
    caption: string;
}

export interface ProjectCaseStudy {
    slug: string;
    overview: string;
    problemStatement: string | null;
    proposedSolution: string | null;
    projectType: string | null;
    role: string | null;
    features: ProjectFeature[];
    architecture: ProjectArchitectureLayer[];
    databaseEntities: string[];
    designPatterns: string[];
    challenges: ProjectChallenge[];
    securityPractices: string[];
    learningOutcomes: string[];
    screenshots: ProjectScreenshot[];
}

/* =========================================
   ACADEMIC KNOWLEDGE TYPES
========================================= */

export interface AcademicKnowledgeArea {
    id: number;
    title: string;
    description: string;
    icon: string;
    subjects: string[];
}

/* =========================================
   SEMESTER RESULT TYPES
========================================= */

export type SemesterStatus =
    | 'completed'
    | 'in-progress'
    | 'upcoming';

export interface SemesterResult {
    id: number;
    semester: number;
    gpa: number | null;
    cgpa: number | null;
    status: SemesterStatus;
}

/* =========================================
   PROFESSIONAL EXPERIENCE TYPES
========================================= */

export type ExperienceType =
    | 'full-time'
    | 'part-time'
    | 'internship'
    | 'freelance'
    | 'independent'
    | 'academic'
    | 'volunteer';

export type ExperienceStatus =
    | 'ongoing'
    | 'completed'
    | 'unspecified';

export type ExperienceLocationType =
    | 'remote'
    | 'on-site'
    | 'hybrid';

export interface PortfolioExperience {
    id: number;

    title: string;
    organization: string;

    organizationLogo: string | null;
    organizationUrl: string | null;

    type: ExperienceType;
    status: ExperienceStatus;

    location: string | null;
    locationType: ExperienceLocationType | null;

    startDate: string | null;
    endDate: string | null;

    description: string;

    responsibilities: string[];
    contributions: string[];
    technologies: string[];

    relatedProjectSlugs: string[];

    featured: boolean;
    isPlaceholder: boolean;
}

export interface ExperienceCategoryItem {
    label: string;
    value: ExperienceType | 'all';
}

/* =========================================
   PROFESSIONAL ACHIEVEMENT TYPES
========================================= */

export type AchievementCategory =
    | 'academic'
    | 'technical'
    | 'project'
    | 'professional'
    | 'competition'
    | 'award'
    | 'other';

export type AchievementType =
    | 'achievement'
    | 'milestone';

export type AchievementStatus =
    | 'completed'
    | 'in-progress';

export interface PortfolioAchievement {
    id: number;

    title: string;
    slug: string;

    description: string;

    category: AchievementCategory;
    type: AchievementType;
    status: AchievementStatus;

    organization: string | null;
    date: string | null;

    image: string | null;
    evidenceUrl: string | null;

    highlights: string[];
    skills: string[];

    relatedProjectSlug: string | null;

    featured: boolean;
    isPlaceholder: boolean;
}

export interface AchievementCategoryItem {
    label: string;
    value: AchievementCategory | 'all';
}

/* =========================================
   PROFESSIONAL SERVICE TYPES
========================================= */

export type ServiceCategory =
    | 'web'
    | 'database'
    | 'ai'
    | 'mobile'
    | 'desktop'
    | 'maintenance';

export type ServiceReadiness =
    | 'project-based'
    | 'developing';

export interface PortfolioService {
    id: number;
    title: string;
    slug: string;

    shortDescription: string;
    description: string;

    category: ServiceCategory;
    readiness: ServiceReadiness;

    icon: string;
    image: string | null;

    technologies: string[];
    deliverables: string[];
    relatedProjectSlugs: string[];

    featured: boolean;
    isPlaceholder: boolean;
}

export interface ServiceCategoryItem {
    label: string;
    value: ServiceCategory | 'all';
}

/* =========================================
   DEVELOPMENT PROCESS TYPES
========================================= */

export interface DevelopmentProcessStep {
    id: number;
    title: string;
    description: string;
    icon: string;
    activities: string[];
}

/* =========================================
   FREQUENTLY ASKED QUESTIONS
========================================= */

export interface PortfolioFAQ {
    id: number;
    question: string;
    answer: string;
}

/* =========================================
   PROFESSIONAL RESUME TYPES
========================================= */

export interface ResumeSkillGroup {
    id: number;
    title: string;
    skills: string[];
}

export interface PortfolioResume {
    headline: string;
    professionalSummary: string;
    careerObjective: string;
    skillGroups: ResumeSkillGroup[];
    softSkills: string[];
    featuredProjectSlugs: string[];
    additionalProjects: string[];
}

/* =========================================
   TECHNICAL BLOG TYPES
========================================= */

export type BlogCategory =
    | 'web'
    | 'software-engineering'
    | 'ai'
    | 'database'
    | 'mobile'
    | 'tools'
    | 'other';

export type BlogStatus =
    | 'draft'
    | 'published'
    | 'archived';

export interface BlogContentSection {
    id: number;

    heading: string;

    paragraphs: string[];

    code?: string;

    codeLanguage?: string;
}

export interface PortfolioBlogPost {
    id: number;

    title: string;
    slug: string;

    excerpt: string;

    category: BlogCategory;
    status: BlogStatus;

    author: string;

    coverImage: string | null;

    publishedAt: string | null;
    updatedAt: string | null;

    tags: string[];

    content: BlogContentSection[];

    relatedProjectSlugs: string[];

    featured: boolean;
    isPlaceholder: boolean;
}

export interface BlogCategoryItem {
    label: string;
    value: BlogCategory | 'all';
}

/* =========================================
   GROUPED NAVIGATION TYPES
========================================= */

export type PortfolioNavigationEntry =
    | {
          type: 'link';
          title: string;
          href: string;
      }
    | {
          type: 'dropdown';
          title: string;
          id: string;
          children: PortfolioNavItem[];
      };

/* =========================================
   PROFESSIONAL CONTACT TYPES
========================================= */

export type ContactInquiryType =
    | 'general'
    | 'project';

export type ContactMethod =
    | 'email'
    | 'phone'
    | 'whatsapp'
    | 'linkedin'
    | 'github';

export interface PortfolioContactMethod {
    id: number;
    type: ContactMethod;
    title: string;
    value: string;
    description: string;
    href: string;
    external: boolean;
}

export interface PortfolioContact {
    email: string;
    phone: string;
    phoneDisplay: string;
    whatsapp: string;
    location: string;
}

export interface ContactFormData {
    inquiryType: ContactInquiryType;
    name: string;
    email: string;
    company: string;
    phone: string;
    service: string;
    budget: string;
    timeline: string;
    subject: string;
    message: string;
    consent: boolean;
}

export type ContactFormErrors = Partial<
    Record<keyof ContactFormData, string>
>;

export interface ContactSelectOption {
    label: string;
    value: string;
}

/* =========================================
   DATABASE-DRIVEN PORTFOLIO PROFILE
========================================= */

export interface DynamicPortfolioProfile {
    id: number;
    name: string;
    headline: string;
    introduction: string | null;
    biography: string | null;
    location: string | null;
    avatar: string | null;
    aboutImage: string | null;
    email: string | null;
    phone: string | null;
    phoneDisplay: string | null;
    whatsapp: string | null;
    socialLinks: SocialLink[];
}

/* =========================================
   DATABASE-DRIVEN TECHNOLOGY TYPES
========================================= */

export interface DynamicTechnology extends Technology {
    slug: string;
    featured: boolean;
}

export interface DynamicTechnologyCategory {
    label: string;
    value: TechnologyCategory;
}

/* =========================================
   DATABASE-DRIVEN CERTIFICATION TYPES
========================================= */

export interface DynamicCertification
    extends PortfolioCertification {

    validityStatus:
        | 'active'
        | 'expired'
        | 'unknown';
}

export interface DynamicCertificationCategory {
    label: string;

    value: CertificationCategory;
}