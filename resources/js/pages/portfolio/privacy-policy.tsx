import LegalPage, { LegalLink, LegalSection, type LegalDocument } from '@/components/portfolio/legal-page';

export default function PrivacyPolicy({ document }: { document: LegalDocument }) {
    return (
        <LegalPage title={document.title} description={document.description}>
            {document.sections.map((section) => (
                <LegalSection key={section.id} id={section.id} title={section.heading}>
                    <p className="whitespace-pre-line break-words">{section.body}</p>
                </LegalSection>
            ))}
            <nav aria-label="Related links" className="flex flex-wrap gap-x-5 gap-y-2">
                <LegalLink href="/contact">Contact page</LegalLink>
                <LegalLink href="/terms-and-conditions">Terms &amp; Conditions</LegalLink>
            </nav>
        </LegalPage>
    );
}
