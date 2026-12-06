import type {
    ContactFormData,
    ContactFormErrors,
    PortfolioService,
} from '@/types/portfolio';


/* =========================================
   CONTACT FORM VALIDATION
========================================= */

export function validateContactForm(
    data: ContactFormData,
    portfolioServices: PortfolioService[],
): ContactFormErrors {

    const errors: ContactFormErrors = {};

    const name = data.name.trim();
    const email = data.email.trim();
    const subject = data.subject.trim();
    const message = data.message.trim();

    /* NAME */

    if (name.length < 2) {

        errors.name =
            'Please enter your full name.';

    } else if (name.length > 100) {

        errors.name =
            'Name must not exceed 100 characters.';
    }

    /* EMAIL */

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

        errors.email =
            'Please enter a valid email address.';
    }

    /* COMPANY */

    if (data.company.length > 100) {

        errors.company =
            'Company name is too long.';
    }

    /* OPTIONAL PHONE */

    if (
        data.phone.trim() &&
        !/^[+\d\s()-]{7,25}$/.test(
            data.phone.trim(),
        )
    ) {

        errors.phone =
            'Please enter a valid phone number.';
    }

    /* SUBJECT */

    if (subject.length < 5) {

        errors.subject =
            'Subject must contain at least 5 characters.';

    } else if (subject.length > 150) {

        errors.subject =
            'Subject must not exceed 150 characters.';
    }

    /* MESSAGE */

    if (message.length < 20) {

        errors.message =
            'Please provide at least 20 characters.';

    } else if (message.length > 2000) {

        errors.message =
            'Message must not exceed 2000 characters.';
    }

    /* PROJECT INQUIRY */

    if (data.inquiryType === 'project') {

        const validService =
            portfolioServices.some(
                (service) =>
                    !service.isPlaceholder &&
                    service.slug === data.service,
            );

        if (
            !validService &&
            data.service !== 'other'
        ) {

            errors.service =
                'Please select a service.';
        }
    }

    /* CONSENT */

    if (!data.consent) {

        errors.consent =
            'Please confirm before continuing.';
    }

    return errors;
}

/* =========================================
   BUILD PROFESSIONAL CONTACT MESSAGE
========================================= */

export function buildContactMessage(
    data: ContactFormData,
    portfolioServices: PortfolioService[],
): string {

    const service = portfolioServices.find(
        (item) => item.slug === data.service,
    );

    const lines: string[] = [

        'Hello Burhan,',

        '',

        data.inquiryType === 'project'
            ? 'I would like to discuss a software development project.'
            : 'I would like to contact you regarding a professional inquiry.',

        '',

        'CONTACT INFORMATION',

        `Name: ${data.name.trim()}`,

        `Email: ${data.email.trim()}`,

    ];

    if (data.company.trim()) {

        lines.push(
            `Company: ${data.company.trim()}`,
        );
    }

    if (data.phone.trim()) {

        lines.push(
            `Phone: ${data.phone.trim()}`,
        );
    }

    /* PROJECT INFORMATION */

    if (data.inquiryType === 'project') {

        lines.push(
            '',
            'PROJECT INFORMATION',
            `Service: ${service?.title ?? 'Other'}`,
            `Budget: ${data.budget || 'To be discussed'}`,
            `Timeline: ${data.timeline || 'To be discussed'}`,
        );
    }

    lines.push(
        '',
        `Subject: ${data.subject.trim()}`,
        '',
        'MESSAGE',
        data.message.trim(),
        '',
        'Thank you.',
        '',
        'Sent via Burhan.dev Portfolio',
    );

    return lines.join('\n');
}

/* =========================================
   GENERATE EMAIL INQUIRY URL
========================================= */

/* =========================================
   GENERATE DYNAMIC EMAIL URL
========================================= */

export function buildContactEmailUrl(
    data: ContactFormData,
    email: string,
    portfolioServices: PortfolioService[],
): string {

    const subject = encodeURIComponent(
        `Portfolio Inquiry: ${data.subject.trim()}`,
    );

    const body = encodeURIComponent(
        buildContactMessage(data, portfolioServices),
    );

    return `mailto:${email}?subject=${subject}&body=${body}`;
}

/* =========================================
   GENERATE DYNAMIC WHATSAPP URL
========================================= */

export function buildContactWhatsAppUrl(
    data: ContactFormData,
    whatsapp: string,
    portfolioServices: PortfolioService[],
): string {

    const message = encodeURIComponent(
        buildContactMessage(data, portfolioServices),
    );

    return `https://wa.me/${whatsapp}?text=${message}`;
}