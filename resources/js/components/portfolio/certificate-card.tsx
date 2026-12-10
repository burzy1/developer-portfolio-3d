import { useRef } from 'react';
import CertificateInspector from '@/components/portfolio/certificate-inspector/viewer';
import {
    getCertificationValidity,
    certificationValidityLabels,
} from '@/utils/portfolio/certification';

import {
    Award,
    Building2,
    CalendarDays,
    ExternalLink,
    Eye,
    Star,
    X,
} from 'lucide-react';

import type {
    PortfolioCertification,
} from '@/types/portfolio';

import {
    certificationCategories,
} from '@/config/portfolio-certifications';

/* =========================================
   CERTIFICATE CARD PROPS
========================================= */

interface CertificateCardProps {
    certification: PortfolioCertification;
    inspectIn3D?: boolean;
}

/* =========================================
   DATE FORMATTING
========================================= */

function formatDate(date: string | null): string {
    if (!date) {
        return 'Not provided';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Not provided';
    }

    return new Intl.DateTimeFormat('en', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(parsedDate);
}

/* =========================================
   CERTIFICATE CARD COMPONENT
========================================= */

export default function CertificateCard({
    certification,
    inspectIn3D = false,
}: CertificateCardProps) {

    const dialogRef =
        useRef<HTMLDialogElement | null>(null);
    
    const validity =
    getCertificationValidity(certification);

    const categoryLabel =
        certificationCategories.find(
            (category) =>
                category.value === certification.category,
        )?.label;

    const openPreview = () => {
        dialogRef.current?.showModal();
    };

    const closePreview = () => {
        dialogRef.current?.close();
    };

    return (
        <article className="certificate-card">

            {/* Certificate Image */}

            <div className="certificate-image-wrapper">

                {certification.image ? (

                    <img
                        src={certification.image}
                        alt={`${certification.title} certificate`}
                        className="certificate-image"
                        loading="lazy"
                    />

                ) : (

                    <div className="certificate-placeholder">

                        <Award
                            size={70}
                            strokeWidth={1.2}
                            aria-hidden="true"
                        />

                        <span>Certificate Preview</span>

                    </div>

                )}

                {/* Featured Label */}

                {certification.featured && (

                    <span className="certificate-featured">

                        <Star size={13} />

                        Featured

                    </span>

                )}

            </div>

            {/* Certificate Information */}

            <div className="certificate-content">

                <div className="certificate-meta-row">

    <span className="certificate-category">

        {categoryLabel}

    </span>

    <span
        className={`certificate-validity certificate-validity-${validity}`}
    >

        <span className="certificate-validity-dot" />

        {certificationValidityLabels[validity]}

    </span>

            </div>

                <h3>
                    {certification.title}
                </h3>

                {/* Issuing Organization */}

                <div className="certificate-info">

                    <Building2
                        size={17}
                        aria-hidden="true"
                    />

                    <span>
                        {certification.issuer}
                    </span>

                </div>

                {/* Issue Date */}

                {certification.issueDate && (

                    <div className="certificate-info">

                        <CalendarDays
                            size={17}
                            aria-hidden="true"
                        />

                        <span>
                            Issued: {formatDate(
                                certification.issueDate
                            )}
                        </span>

                    </div>

                )}

                {/* Expiration Date */}

                {certification.expirationDate && (

                    <div className="certificate-info">

                        <CalendarDays
                            size={17}
                            aria-hidden="true"
                        />

                        <span>
                            Expires: {formatDate(
                                certification.expirationDate
                            )}
                        </span>

                    </div>

                )}

                {/* Description */}

                <p className="certificate-description">

                    {certification.description}

                </p>
                {/* Associated Skills */}

{certification.skills.length > 0 && (

    <div className="certificate-skills">

        <h4>Associated Skills</h4>

        <div className="certificate-skill-list">

            {certification.skills.map((skill) => (

                <span
                    key={skill}
                    className="certificate-skill"
                >

                    {skill}

                </span>

            ))}

        </div>

    </div>

)}

                {/* Credential ID */}

                {certification.credentialId && (

                    <div className="certificate-credential">

                        <span>Credential ID</span>

                        <strong>
                            {certification.credentialId}
                        </strong>

                    </div>

                )}

                {/* Certificate Actions */}

                            <div className="certificate-actions">
                                {!certification.isPlaceholder &&
                !certification.credentialUrl && (

                <span className="certificate-sample">

                    Credential verification pending

                </span>

            )}
                    {certification.isPlaceholder ? (

                        <span className="certificate-sample">

                            Sample Credential

                        </span>

                    ) : (

                        <>

                            {certification.image && (

                                <button
                                    type="button"
                                    className="certificate-action"
                                    onClick={openPreview}
                                >

                                    <Eye size={17} />

                                    View Certificate

                                </button>

                            )}

                            {certification.credentialUrl && (

                                <a
                                    href={certification.credentialUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="certificate-action"
                                >

                                    <ExternalLink size={17} />

                                    Verify Credential

                                </a>

                            )}

                        </>

                    )}

                </div>

            </div>

            {/* Certificate Preview Modal */}

            {certification.image && (

                <dialog
                    ref={dialogRef}
                    className={inspectIn3D ? "certificate-dialog certificate-dialog--inspector" : "certificate-dialog"}
                    aria-label={`${certification.title} preview`}
                >

                    <div className="certificate-dialog-header">

                        <h3>
                            {certification.title}
                        </h3>

                        <button
                            type="button"
                            onClick={closePreview}
                            className="certificate-dialog-close"
                            aria-label="Close certificate preview"
                        >

                            <X size={22} />

                        </button>

                    </div>

                    {inspectIn3D ? (
                        <CertificateInspector certification={certification} dialogRef={dialogRef} />
                    ) : (
                        <img
                            src={certification.image}
                            alt={`${certification.title} full certificate`}
                            className="certificate-dialog-image"
                            loading="lazy"
                        />
                    )}

                </dialog>

            )}

        </article>
    );
}