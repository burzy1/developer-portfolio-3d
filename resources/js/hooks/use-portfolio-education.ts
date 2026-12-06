import { usePage } from '@inertiajs/react';

import type {
    PortfolioEducation,
    SemesterResult,
    AcademicKnowledgeArea,
} from '@/types/portfolio';

interface EducationPageProps {
    [key: string]: unknown;

    portfolioEducation?: PortfolioEducation[];

    portfolioCurrentEducation?: PortfolioEducation | null;

    portfolioSemesters?: SemesterResult[];

    portfolioAcademicKnowledge?: AcademicKnowledgeArea[];
}

export default function usePortfolioEducation() {

    const { props } =
        usePage<EducationPageProps>();

    const education =
        props.portfolioEducation ?? [];

    const currentEducation =
        props.portfolioCurrentEducation ?? null;

    const semesters =
        props.portfolioSemesters ?? [];

    const knowledgeAreas =
        props.portfolioAcademicKnowledge ?? [];

    const completedSemesters =
        semesters.filter(
            (semester) => semester.status === 'completed',
        );

    const recordedGPAs = completedSemesters
        .map((semester) => semester.gpa)
        .filter(
            (gpa): gpa is number => gpa !== null,
        );

    const latestResult = [...completedSemesters]

        .sort((a, b) => b.semester - a.semester)

        .find((semester) => semester.cgpa !== null);

    const currentSemester =
        currentEducation?.semester ?? null;

    const totalSemesters =
        currentEducation?.totalSemesters ?? null;

    const degreeProgress =
        totalSemesters && totalSemesters > 0

            ? Math.min(
                100,
                Math.round(
                    completedSemesters.length /
                    totalSemesters * 100,
                ),
            )

            : 0;

    return {

        education,

        currentEducation,

        semesters,

        knowledgeAreas,

        completedSemesters,

        currentSemester,

        totalSemesters,

        degreeProgress,

        latestCGPA:
            latestResult?.cgpa ?? null,

        highestGPA:
            recordedGPAs.length > 0
                ? Math.max(...recordedGPAs)
                : null,

        educationCount:
            education.length,

        completedSemesterCount:
            completedSemesters.length,

        knowledgeAreaCount:
            knowledgeAreas.length,

        isDynamic:
            Array.isArray(props.portfolioEducation),
    };
}