import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useEffect, useRef, useState } from 'react';

import {
    Mail,
    MessageCircle,
    Send,
    BriefcaseBusiness,
    RotateCcw,
    Copy,
    CheckCircle2,
    Circle,
    CircleAlert,
    LoaderCircle,
} from 'lucide-react';

import usePortfolioProfile from
    '@/hooks/use-portfolio-profile';

import {
    contactBudgetOptions,
    contactTimelineOptions,
} from '@/config/portfolio-contact';

import {
    validateContactForm,
    buildContactMessage,
    buildContactEmailUrl,
    buildContactWhatsAppUrl,
} from '@/utils/portfolio/contact';

import type {
    ContactFormData,
    ContactFormErrors,
    ContactInquiryType,
} from '@/types/portfolio';

import './contact-status-batch/state.css';

type Feedback = {
    kind: 'sending' | 'success' | 'error' | 'info';
    message: string;
};

const fieldLabels = {
    name: 'Full name',
    email: 'Email address',
    company: 'Company',
    phone: 'Phone',
    service: 'Required service',
    budget: 'Estimated budget',
    timeline: 'Project timeline',
    subject: 'Subject',
    message: 'Message',
    consent: 'Consent',
} as const satisfies Partial<Record<keyof ContactFormData, string>>;

function focusField(field: string) {
    document.getElementById(`contact-${field}`)?.focus();
}

/* =========================================
   CONTACT FORM PROPS
========================================= */

interface ContactFormProps {
    initialService?: string;
}

/* =========================================
   INITIAL FORM DATA
========================================= */

function createInitialForm(
    initialService = '',
): ContactFormData {

    return {

        inquiryType: initialService
            ? 'project'
            : 'general',

        name: '',
        email: '',
        company: '',
        phone: '',

        service: initialService,
        budget: '',
        timeline: '',

        subject: '',
        message: '',

        consent: false,
    };
}

/* =========================================
   ADVANCED CONTACT FORM
========================================= */

export default function ContactForm({
    initialService = '',
}: ContactFormProps) {
    const { services: portfolioServices, settings } = usePortfolioContent();


    const { contact } = usePortfolioProfile();

    const [data, setData] =
        useState<ContactFormData>(
            () => createInitialForm(initialService),
        );

    const [errors, setErrors] =
        useState<ContactFormErrors>({});

    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const submissionLock = useRef(false);
    const feedbackSummary = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (feedback?.kind === 'error') feedbackSummary.current?.focus();
    }, [feedback]);
    const [submitting, setSubmitting] = useState(false);

    const services = portfolioServices.filter(
        (service) => !service.isPlaceholder,
    );

    /* =====================================
       UPDATE FORM FIELD
    ===================================== */

    function updateField<
        K extends keyof ContactFormData
    >(
        field: K,
        value: ContactFormData[K],
    ) {

        setData((previous) => ({
            ...previous,
            [field]: value,
        }));

        setErrors((previous) => {

            const next = { ...previous };

            delete next[field];

            return next;
        });

        setFeedback(null);
    }

    /* =====================================
       CHANGE INQUIRY TYPE
    ===================================== */

    const changeInquiryType = (
        type: ContactInquiryType,
    ) => {

        updateField('inquiryType', type);

        setErrors({});
    };

    /* =====================================
       VALIDATE ALL FORM FIELDS
    ===================================== */

    const validate = (): boolean => {
        const validationErrors = validateContactForm(data, portfolioServices);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            setFeedback({ kind: 'error', message: 'Review the fields below before continuing.' });
            return false;
        }
        setFeedback(null);
        return true;
    };

    const submitInquiry = async () => {
        if (!settings.contactEnabled || submissionLock.current || !validate()) return;
        submissionLock.current = true;
        setSubmitting(true);
        setFeedback({ kind: 'sending', message: 'Sending your inquiry…' });
        try {
            const token = document.cookie.split('; ').find(value => value.startsWith('XSRF-TOKEN='))?.slice('XSRF-TOKEN='.length);
            const response = await fetch('/contact/inquiries', {
                method: 'POST', credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': token ? decodeURIComponent(token) : '' },
                body: JSON.stringify(data),
            });
            if (response.status === 422) {
                const result = await response.json() as { errors?: Record<string, string[]> };
                const serverErrors = Object.fromEntries(Object.entries(result?.errors ?? {}).flatMap(([field, messages]) =>
                    Object.hasOwn(fieldLabels, field) && Array.isArray(messages) && typeof messages[0] === 'string'
                        ? [[field, messages[0]]] : [],
                )) as ContactFormErrors;
                setErrors(serverErrors);
                setFeedback({
                    kind: 'error',
                    message: Object.keys(serverErrors).length
                        ? 'Please correct the highlighted fields and try again.'
                        : 'The server could not validate your inquiry. Review the entries and try again.',
                });
                return;
            }
            if (response.status !== 201) {
                const message = response.status === 429
                    ? 'Too many inquiries. Please try again in a minute.'
                    : response.status === 419
                        ? 'Your session expired. Copy your inquiry before refreshing the page.'
                        : response.status === 503
                            ? 'Online inquiries are temporarily unavailable. Try a direct contact method.'
                            : 'Your inquiry could not be submitted. Please try again or use a direct contact method.';
                setFeedback({ kind: 'error', message });
                return;
            }
            const receipt = await response.json() as { message?: unknown } | null;
            if (typeof receipt?.message !== 'string' || !receipt.message.trim()) {
                setFeedback({ kind: 'error', message: 'The server did not confirm receipt. Your entries are still here.' });
                return;
            }
            setData(createInitialForm(initialService));
            setErrors({});
            setFeedback({ kind: 'success', message: 'Your inquiry has been received. Thank you for getting in touch.' });
        } catch {
            setFeedback({ kind: 'error', message: 'Could not confirm delivery. Your entries are still here.' });
        } finally {
            submissionLock.current = false;
            setSubmitting(false);
        }
    };

    /* =====================================
       CONTINUE THROUGH EMAIL
    ===================================== */

    const continueViaEmail = () => {

        if (!contact.email) {
            setFeedback({ kind: 'error', message: 'Email contact is currently unavailable.' });
            return;
        }

        if (!validate()) {
            return;
        }

        window.location.href =
            buildContactEmailUrl(data, contact.email, portfolioServices);

        setFeedback({ kind: 'info', message: 'Your inquiry is prepared. Review and send it in your email application.' });
    };

    /* =====================================
       CONTINUE THROUGH WHATSAPP
    ===================================== */

    const continueViaWhatsApp = () => {

        if (!contact.whatsapp) {
            setFeedback({ kind: 'error', message: 'WhatsApp contact is currently unavailable.' });
            return;
        }

        if (!validate()) {
            return;
        }

        window.open(
            buildContactWhatsAppUrl(data, contact.whatsapp, portfolioServices),
            '_blank',
            'noopener,noreferrer',
        );

        setFeedback({ kind: 'info', message: 'Your WhatsApp inquiry is prepared. Review the message and press Send.' });
    };

    /* =====================================
       COPY COMPLETE INQUIRY
    ===================================== */

    const copyInquiry = async () => {

        if (!validate()) {
            return;
        }

        try {

            await navigator.clipboard.writeText(
                buildContactMessage(data, portfolioServices),
            );

            setFeedback({ kind: 'info', message: 'Inquiry copied. You can paste it into your preferred messaging application.' });

        } catch {

            setFeedback({ kind: 'error', message: 'Clipboard access is unavailable. Please use email or WhatsApp instead.' });
        }
    };

    /* =====================================
       RESET FORM
    ===================================== */

    const resetForm = () => {

        setData(
            createInitialForm(initialService),
        );

        setErrors({});

        setFeedback(null);
    };

    const renderError = (
        field: keyof ContactFormData,
    ) => (

        errors[field] ? (

            <span
                id={`contact-${field}-error`}
                className="contact-field-error"
                role="alert"
            >

                {errors[field]}

            </span>

        ) : null
    );

    const readiness = validateContactForm(data, portfolioServices);
    const required = data.inquiryType === 'project'
        ? ['name', 'email', 'service', 'subject', 'message', 'consent'] as const
        : ['name', 'email', 'subject', 'message', 'consent'] as const;
    const fieldsReady = required.filter((field) => !readiness[field] && !errors[field]).length;
    const corrections = (Object.keys(fieldLabels) as (keyof typeof fieldLabels)[])
        .filter((field) => errors[field]);
    const FeedbackIcon = feedback?.kind === 'sending' ? LoaderCircle
        : feedback?.kind === 'success' ? CheckCircle2
            : feedback?.kind === 'error' ? CircleAlert : Circle;

    return (
        <section
            id="contact-form"
            className="contact-form-card"
            aria-labelledby="contact-form-heading"
        >

            {/* FORM HEADER */}

            <div className="contact-form-heading">

                <span className="academics-eyebrow">

                    <Send size={16} />

                    START A CONVERSATION

                </span>

                <h2 id="contact-form-heading">

                    Send Me a Message

                </h2>

                <p>

                    Tell me about your requirements,
                    professional opportunity or project idea.

                </p>

            </div>

            {/* INQUIRY TYPE */}

            <div
                className="contact-inquiry-tabs"
                role="group"
                aria-label="Inquiry type"
            >

                <button
                    type="button"
                    disabled={submitting}
                    aria-pressed={
                        data.inquiryType === 'general'
                    }
                    className={
                        data.inquiryType === 'general'
                            ? 'contact-tab-active'
                            : ''
                    }
                    onClick={() =>
                        changeInquiryType('general')
                    }
                >

                    <Mail size={18} />

                    General Inquiry

                </button>

                <button
                    type="button"
                    disabled={submitting}
                    aria-pressed={
                        data.inquiryType === 'project'
                    }
                    className={
                        data.inquiryType === 'project'
                            ? 'contact-tab-active'
                            : ''
                    }
                    onClick={() =>
                        changeInquiryType('project')
                    }
                >

                    <BriefcaseBusiness size={18} />

                    Project Inquiry

                </button>

            </div>

            <form
                noValidate
                className="contact-form"
                onSubmit={(event) => {

                    event.preventDefault();

                    void submitInquiry();
                }}
            >

                {feedback && (
                    <div
                        key={feedback.kind}
                        className="contact-status-batch"
                        data-state={feedback.kind}
                        ref={feedbackSummary}
                        role={feedback.kind === 'error' ? 'alert' : 'status'}
                        tabIndex={feedback.kind === 'error' ? -1 : undefined}
                    >
                        <FeedbackIcon size={20} aria-hidden="true" />
                        <div>
                            <p>{feedback.message}</p>
                            {feedback.kind === 'error' && corrections.length > 0 && (
                                <ul aria-label="Fields to review">
                                    {corrections.map((field) => (
                                        <li key={field}>
                                            <button type="button" onClick={() => focusField(field)}>
                                                {fieldLabels[field]}
                                            </button>
                                            : {errors[field]}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}

                <fieldset className="contact-status-fields" disabled={submitting} aria-busy={submitting}>

                {/* NAME AND EMAIL */}

                <div className="contact-form-row">

                    <div className="contact-field">

                        <label htmlFor="contact-name">

                            Full Name *

                        </label>

                        <input
                            id="contact-name"
                            type="text"
                            autoComplete="name"
                            placeholder="Enter your full name"
                            required
                            maxLength={100}
                            value={data.name}
                            aria-invalid={!!errors.name}
                            aria-describedby={
                                errors.name
                                    ? 'contact-name-error'
                                    : undefined
                            }
                            onChange={(event) =>
                                updateField(
                                    'name',
                                    event.target.value,
                                )
                            }
                        />

                        {renderError('name')}

                    </div>

                    <div className="contact-field">

                        <label htmlFor="contact-email">

                            Email Address *

                        </label>

                        <input
                            id="contact-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            required
                            maxLength={254}
                            value={data.email}
                            aria-invalid={!!errors.email}
                            aria-describedby={
                                errors.email
                                    ? 'contact-email-error'
                                    : undefined
                            }
                            onChange={(event) =>
                                updateField(
                                    'email',
                                    event.target.value,
                                )
                            }
                        />

                        {renderError('email')}

                    </div>

                </div>

                {/* COMPANY AND PHONE */}

                <div className="contact-form-row">

                    <div className="contact-field">

                        <label htmlFor="contact-company">

                            Company / Organization

                        </label>

                        <input
                            id="contact-company"
                            type="text"
                            autoComplete="organization"
                            placeholder="Optional"
                            maxLength={100}
                            value={data.company}
                            onChange={(event) =>
                                updateField(
                                    'company',
                                    event.target.value,
                                )
                            }
                        />

                        {renderError('company')}

                    </div>

                    <div className="contact-field">

                        <label htmlFor="contact-phone">

                            Phone Number

                        </label>

                        <input
                            id="contact-phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="Optional"
                            maxLength={25}
                            value={data.phone}
                            aria-invalid={!!errors.phone}
                            aria-describedby={
                                errors.phone
                                    ? 'contact-phone-error'
                                    : undefined
                            }
                            onChange={(event) =>
                                updateField(
                                    'phone',
                                    event.target.value,
                                )
                            }
                        />

                        {renderError('phone')}

                    </div>

                </div>

                {/* PROJECT INQUIRY FIELDS */}

                {data.inquiryType === 'project' && (

                    <div className="contact-project-fields">

                        <h3>

                            <BriefcaseBusiness size={19} />

                            Project Information

                        </h3>

                        {/* SERVICE */}

                        <div className="contact-field">

                            <label htmlFor="contact-service">

                                Required Service *

                            </label>

                            <select
                                id="contact-service"
                                required
                                value={data.service}
                                aria-invalid={
                                    !!errors.service
                                }
                                aria-describedby={
                                    errors.service
                                        ? 'contact-service-error'
                                        : undefined
                                }
                                onChange={(event) =>
                                    updateField(
                                        'service',
                                        event.target.value,
                                    )
                                }
                            >

                                <option value="">

                                    Select a service

                                </option>

                                {services.map((service) => (

                                    <option
                                        key={service.id}
                                        value={service.slug}
                                    >

                                        {service.title}

                                    </option>

                                ))}

                                <option value="other">

                                    Other / Custom Project

                                </option>

                            </select>

                            {renderError('service')}

                        </div>

                        {/* BUDGET AND TIMELINE */}

                        <div className="contact-form-row">

                            <div className="contact-field">

                                <label htmlFor="contact-budget">

                                    Estimated Budget

                                </label>

                                <select
                                    id="contact-budget"
                                    aria-invalid={!!errors.budget}
                                    aria-describedby={errors.budget ? 'contact-budget-error' : undefined}
                                    value={data.budget}
                                    onChange={(event) =>
                                        updateField(
                                            'budget',
                                            event.target.value,
                                        )
                                    }
                                >

                                    {contactBudgetOptions.map(
                                        (option) => (

                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >

                                                {option.label}

                                            </option>

                                        ),
                                    )}

                                </select>

                                {renderError('budget')}

                            </div>

                            <div className="contact-field">

                                <label htmlFor="contact-timeline">

                                    Project Timeline

                                </label>

                                <select
                                    id="contact-timeline"
                                    aria-invalid={!!errors.timeline}
                                    aria-describedby={errors.timeline ? 'contact-timeline-error' : undefined}
                                    value={data.timeline}
                                    onChange={(event) =>
                                        updateField(
                                            'timeline',
                                            event.target.value,
                                        )
                                    }
                                >

                                    {contactTimelineOptions.map(
                                        (option) => (

                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >

                                                {option.label}

                                            </option>

                                        ),
                                    )}

                                </select>

                                {renderError('timeline')}

                            </div>

                        </div>

                    </div>

                )}

                {/* SUBJECT */}

                <div className="contact-field">

                    <label htmlFor="contact-subject">

                        Subject *

                    </label>

                    <input
                        id="contact-subject"
                        type="text"
                        placeholder="How can I help you?"
                        required
                        maxLength={150}
                        value={data.subject}
                        aria-invalid={!!errors.subject}
                        aria-describedby={
                            errors.subject
                                ? 'contact-subject-error'
                                : undefined
                        }
                        onChange={(event) =>
                            updateField(
                                'subject',
                                event.target.value,
                            )
                        }
                    />

                    {renderError('subject')}

                </div>

                {/* MESSAGE */}

                <div className="contact-field">

                    <label htmlFor="contact-message">

                        Your Message *

                    </label>

                    <textarea
                        id="contact-message"
                        rows={6}
                        required
                        maxLength={2000}
                        placeholder={
                            data.inquiryType === 'project'
                                ? 'Describe your project, required features and expected deliverables...'
                                : 'Tell me about your inquiry or professional opportunity...'
                        }
                        value={data.message}
                        aria-invalid={!!errors.message}
                        aria-describedby={
                            errors.message
                                ? 'contact-message-error contact-message-count'
                                : 'contact-message-count'
                        }
                        onChange={(event) =>
                            updateField(
                                'message',
                                event.target.value,
                            )
                        }
                    />

                    <div
                        id="contact-message-count"
                        className="contact-character-count"
                    >

                        {data.message.length} / 2000 characters

                    </div>

                    {renderError('message')}

                </div>

                {/* CONSENT */}

                <div className="contact-consent-wrapper">

                    <label className="contact-consent">

                        <input
                            id="contact-consent"
                            type="checkbox"
                            required
                            checked={data.consent}
                            aria-invalid={!!errors.consent}
                            aria-describedby={
                                errors.consent
                                    ? 'contact-consent-error'
                                    : undefined
                            }
                            onChange={(event) =>
                                updateField(
                                    'consent',
                                    event.target.checked,
                                )
                            }
                        />

                        <span>

                            I agree to share the information
                            provided above for the purpose
                            of responding to my inquiry.

                        </span>

                    </label>

                    {renderError('consent')}

                </div>

                <section className="contact-readiness" aria-labelledby="contact-readiness-heading">
                    <h3 id="contact-readiness-heading">Before sending</h3>
                    <p>{fieldsReady} of {required.length} required fields ready</p>
                    <progress value={fieldsReady} max={required.length} aria-label="Inquiry readiness" />
                    <ul>
                        {required.map((field) => (
                            <li key={field} data-ready={!readiness[field] && !errors[field]}>
                                <span>{fieldLabels[field]}</span>
                                <small>{!readiness[field] && !errors[field] ? 'Ready' : 'Needed'}</small>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* ACTION BUTTONS */}

                <div className="contact-form-actions">
                    {settings.contactEnabled && (
                        <button type="submit" disabled={submitting} className="portfolio-btn-primary">
                            <Send size={19} /> {submitting ? 'Sending…' : 'Send Inquiry'}
                        </button>
                    )}
                    {contact.email && (
                        <button type="button" onClick={continueViaEmail} className="portfolio-btn-outline">
                            <Mail size={19} />
                            Continue via Email
                        </button>
                    )}
                    {contact.whatsapp && (
                        <button type="button" className="contact-whatsapp-button" onClick={continueViaWhatsApp}>
                            <MessageCircle size={19} />
                            Continue via WhatsApp
                        </button>
                    )}
                </div>

                {/* ADDITIONAL ACTIONS */}

                <div className="contact-secondary-actions">

                    <button
                        type="button"
                        onClick={copyInquiry}
                    >

                        <Copy size={16} />

                        Copy Inquiry

                    </button>

                    <button
                        type="button"
                        onClick={resetForm}
                    >

                        <RotateCcw size={16} />

                        Reset Form

                    </button>

                </div>

                </fieldset>

                <p className="contact-form-note">

                    Send Inquiry securely saves your message for review by the portfolio administrator.
                    Email and WhatsApp are optional alternatives and open your own messaging application.
                    Only share information necessary to respond to your inquiry.

                </p>

            </form>

        </section>
    );
}