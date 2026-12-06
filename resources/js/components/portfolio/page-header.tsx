import Breadcrumb from
    '@/components/portfolio/breadcrumb';

import type {
    PageHeaderProps,
} from '@/types/portfolio';

/* =========================================
   REUSABLE PUBLIC PAGE HEADER
========================================= */

export default function PageHeader({
    title,
    highlightedTitle,
    eyebrow,
    description,
    breadcrumbs = [],
}: PageHeaderProps) {

    return (
        <header className="portfolio-page-header">

            {/* Decorative Background */}

            <div
                className="page-header-glow"
                aria-hidden="true"
            />

            <div className="portfolio-container">

                <div className="page-header-content">

                    {/* Breadcrumb */}

                    {breadcrumbs.length > 0 && (

                        <Breadcrumb items={breadcrumbs} />

                    )}

                    {/* Eyebrow */}

                    {eyebrow && (

                        <span className="page-header-eyebrow">

                            {eyebrow}

                        </span>

                    )}

                    {/* Page Title */}

                    <h1>

                        {title}

                        {highlightedTitle && (

                            <>
                                {' '}

                                <span className="portfolio-gradient-text">

                                    {highlightedTitle}

                                </span>
                            </>

                        )}

                    </h1>

                    {/* Page Description */}

                    {description && (

                        <p className="page-header-description">

                            {description}

                        </p>

                    )}

                </div>

            </div>

        </header>
    );
}