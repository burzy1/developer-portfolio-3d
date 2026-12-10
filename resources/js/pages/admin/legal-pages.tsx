import { Head, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import type { LegalDocument } from '@/components/portfolio/legal-page';

type Slug = 'privacy-policy' | 'terms-and-conditions';

function Editor({ slug, document }: { slug: Slug; document: LegalDocument }) {
    const form = useForm({
        description: document.description,
        sections: document.sections.map(({ heading, body }) => ({ heading, body })),
    });
    const errors = form.errors as Record<string, string | undefined>;
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(`/dashboard/legal-pages/${slug}`, {
            preserveScroll: true,
            preserveState: true,
            errorBag: slug,
        });
    }

    return (
        <form className="adm-card space-y-5" onSubmit={save}>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">{document.title}</h2>
                <a className="adm-btn" href={`/${slug}`} target="_blank" rel="noopener noreferrer">
                    View public page <span className="sr-only">(opens a new tab)</span>
                </a>
            </div>
            <p className="adm-muted">Save and publish updates this page for visitors immediately. Enter plain text only.</p>
            <label className="adm-field">
                Page summary
                <textarea className="adm-input" rows={2} required maxLength={300}
                    value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} />
                {errors.description && <span role="alert">{errors.description}</span>}
            </label>
            <div className="space-y-4">
                {form.data.sections.map((section, index) => (
                    <fieldset key={document.sections[index].id} className="adm-nested space-y-3">
                        <legend className="px-2 font-medium">Section {index + 1}</legend>
                        <label className="adm-field">
                            Heading
                            <input className="adm-input" required maxLength={100} value={section.heading}
                                onChange={(event) => form.setData('sections', form.data.sections.map((item, i) =>
                                    i === index ? { ...item, heading: event.target.value } : item))} />
                            {errors[`sections.${index}.heading`] && <span role="alert">{errors[`sections.${index}.heading`]}</span>}
                        </label>
                        <label className="adm-field">
                            Body
                            <textarea className="adm-input" rows={5} required maxLength={5000} value={section.body}
                                onChange={(event) => form.setData('sections', form.data.sections.map((item, i) =>
                                    i === index ? { ...item, body: event.target.value } : item))} />
                            {errors[`sections.${index}.body`] && <span role="alert">{errors[`sections.${index}.body`]}</span>}
                        </label>
                    </fieldset>
                ))}
            </div>
            {errors.sections && <p role="alert">{errors.sections}</p>}
            <div className="adm-actions">
                {form.recentlySuccessful && <span role="status">Published.</span>}
                <button className="adm-btn adm-primary" type="submit" disabled={form.processing || !form.isDirty}>
                    {form.processing ? 'Publishing…' : 'Save and publish'}
                </button>
            </div>
        </form>
    );
}

export default function AdminLegalPages({ privacy, terms }: { privacy: LegalDocument; terms: LegalDocument }) {
    const [selected, setSelected] = useState<Slug>('privacy-policy');

    return (
        <div className="space-y-5">
            <Head title="Legal Pages" />
            <header>
                <h1 className="text-3xl font-bold">Legal Pages</h1>
                <p className="adm-muted">Manage the two public pages linked in your footer.</p>
            </header>
            <div className="flex flex-wrap gap-2" aria-label="Choose a legal page" role="group">
                <button type="button" aria-pressed={selected === 'privacy-policy'} className={`adm-btn ${selected === 'privacy-policy' ? 'adm-primary' : ''}`} onClick={() => setSelected('privacy-policy')}>Privacy Policy</button>
                <button type="button" aria-pressed={selected === 'terms-and-conditions'} className={`adm-btn ${selected === 'terms-and-conditions' ? 'adm-primary' : ''}`} onClick={() => setSelected('terms-and-conditions')}>Terms &amp; Conditions</button>
            </div>
            <div hidden={selected !== 'privacy-policy'}><Editor slug="privacy-policy" document={privacy} /></div>
            <div hidden={selected !== 'terms-and-conditions'}><Editor slug="terms-and-conditions" document={terms} /></div>
        </div>
    );
}
