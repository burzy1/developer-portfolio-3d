import { Head } from '@inertiajs/react';

import PageHeader from
    '@/components/portfolio/page-header';

import AcademicOverview from
    '@/components/portfolio/academic-overview';

import DegreeProgress from
    '@/components/portfolio/degree-progress';

import AcademicPerformance from
    '@/components/portfolio/academic-performance';

import SemesterPerformance from
    '@/components/portfolio/semester-performance';

import EducationSection from
    '@/components/portfolio/education-section';

import AcademicKnowledge from
    '@/components/portfolio/academic-knowledge';

/* =========================================
   PROFESSIONAL EDUCATION PAGE
========================================= */

export default function Education() {

    return (
        <>

            {/* SEO INFORMATION */}

            <Head title="Education & Academic Journey">

                <meta
                    name="description"
                    content="Explore Burhan Ahmad's academic journey, Software Engineering degree, semester-wise GPA and CGPA results, educational qualifications and technical areas of study."
                />

            </Head>

            {/* PAGE HEADER */}

            <PageHeader

                title="Education &"

                highlightedTitle="Academic Journey"

                eyebrow="MY ACADEMIC FOUNDATION"

                description="Explore my educational background, academic performance, university development and continuous journey towards becoming a software engineer."

                breadcrumbs={[
                    {
                        label: 'Education',
                    },
                ]}

            />

            {/* ACADEMIC OVERVIEW */}

            <AcademicOverview />

            {/* UNIVERSITY DEGREE PROGRESS */}

            <DegreeProgress />

            {/* SEMESTER GPA AND CGPA */}

            <SemesterPerformance />

            {/* ACADEMIC PERFORMANCE */}

            <AcademicPerformance />

            {/* EDUCATION TIMELINE */}

            <EducationSection
                showEducationButton={false}
            />

            {/* ACADEMIC KNOWLEDGE */}

            <AcademicKnowledge />

        </>
    );
}