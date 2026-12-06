import { usePage } from '@inertiajs/react';
import type {
    PortfolioExperience, PortfolioAchievement, PortfolioService,
    DevelopmentProcessStep, PortfolioFAQ, PortfolioResume, PortfolioBlogPost,
    AvailabilityStatus, PortfolioAbout, DevelopmentPrinciple, TechnicalCompetency, LearningMilestone,
} from '@/types/portfolio';

export interface PortfolioSettings {
    siteName: string;
    availability: AvailabilityStatus;
    contactEnabled: boolean;
    resumeUrl: string | null;
}
interface PublicContent {
    portfolioExperience: PortfolioExperience[];
    portfolioAchievements: PortfolioAchievement[];
    portfolioServices: PortfolioService[];
    portfolioDevelopmentProcess: DevelopmentProcessStep[];
    portfolioServiceFAQs: PortfolioFAQ[];
    portfolioResume: PortfolioResume | null;
    portfolioBlogPosts: PortfolioBlogPost[];
    portfolioSettings: PortfolioSettings | null;
    portfolioAbout: PortfolioAbout | null;
    portfolioPhilosophy: DevelopmentPrinciple[];
    portfolioCompetencies: TechnicalCompetency[];
    portfolioLearning: LearningMilestone[];
    portfolioOpportunities: { id: number; title: string }[];
}
const emptySettings: PortfolioSettings = {
    siteName: 'Burhan.dev', availability: 'unavailable', contactEnabled: false, resumeUrl: null,
};
export default function usePortfolioContent() {
    const { props } = usePage<{ [key: string]: unknown; portfolioContent?: PublicContent }>();
    const content = props.portfolioContent;
    return {
        experiences: content?.portfolioExperience ?? [],
        achievements: content?.portfolioAchievements ?? [],
        services: content?.portfolioServices ?? [],
        developmentProcess: content?.portfolioDevelopmentProcess ?? [],
        serviceFAQs: content?.portfolioServiceFAQs ?? [],
        resume: content?.portfolioResume ?? null,
        blogPosts: content?.portfolioBlogPosts ?? [],
        settings: content?.portfolioSettings ?? emptySettings,
        about: content?.portfolioAbout ?? null,
        philosophy: content?.portfolioPhilosophy ?? [],
        competencies: content?.portfolioCompetencies ?? [],
        learning: content?.portfolioLearning ?? [],
        opportunities: content?.portfolioOpportunities ?? [],
    };
}
