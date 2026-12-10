import usePortfolioProfile from '@/hooks/use-portfolio-profile';
import usePortfolioContent from '@/hooks/use-portfolio-content';
import { Link } from '@inertiajs/react';

import {
    Download,
    FileText,
    Printer,
    ArrowUpRight,
} from 'lucide-react';

/* =========================================
   PROFESSIONAL RESUME ACTIONS
========================================= */

export default function ResumeActions() {
    const { profile: portfolioProfile } = usePortfolioProfile();
    const { resume } = usePortfolioContent();

    const handlePrint = () => {
        window.print();
    };

    return (
        <section className="resume-actions-section">

            <div className="portfolio-container">

                <div className="resume-actions-card">

                    <div className="resume-actions-icon">

                        <FileText size={36} />

                    </div>

                    <div className="resume-actions-information">

                        <h2>Professional Resume</h2>

                        <p>

                            Download my latest CV or explore
                            my professional qualifications
                            directly on this page.

                        </p>

                    </div>

                    <div className="resume-action-buttons">

                        {portfolioProfile.resumeUrl && (

                            <>

                                <a
                                    href={portfolioProfile.resumeUrl}
                                    download="Burhan_Ahmad_Resume.pdf"
                                    className="portfolio-btn-primary"
                                >

                                    <Download size={18} />

                                    Download CV

                                </a>



                            </>

                        )}

                        {resume && (
                            <button
                                type="button"
                                onClick={handlePrint}
                                className="portfolio-btn-outline"
                            >

                                <Printer size={18} />

                                Print Resume

                            </button>
                        )}

                        <Link
                            href="/projects"
                            className="portfolio-btn-outline"
                        >

                            Explore Projects

                            <ArrowUpRight size={17} />

                        </Link>

                    </div>

                </div>

            </div>

        </section>
    );
}