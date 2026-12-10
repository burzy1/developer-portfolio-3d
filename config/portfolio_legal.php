<?php

// Used until an administrator publishes a replacement.
return [
    'privacy-policy' => [
        'title' => 'Privacy Policy',
        'description' => 'How this portfolio handles your messages, browser settings, and use of the portfolio assistant.',
        'sections' => [
            ['id' => 'scope', 'heading' => 'Who runs this site', 'body' => 'This personal portfolio is run by Burhan Ahmad. This notice covers this website, not external project demos or other sites it links to.'],
            ['id' => 'contact', 'heading' => 'When you send an inquiry', 'body' => <<<'TEXT'
The contact form stores the name, email address, subject, message, inquiry type, and submission time. You can also provide a company and phone number. For project inquiries, it can store your selected service, budget range and timeline. It records when you confirmed that the site may process the inquiry.

Burhan uses these details to review and respond to your message, follow up about your request, and keep track of the conversation. Please do not send passwords, payment details, health records, or other sensitive information.
TEXT],
            ['id' => 'assistant', 'heading' => 'Ask Burhan AI and Read aloud', 'body' => <<<'TEXT'
The public assistant sends your question and relevant recent question context to this website’s server. It answers using public portfolio information and does not send your questions to Gemini. The assistant keeps the chat in the current page session across portfolio navigation, not as a saved chat transcript. Use New chat or reload the page to clear that view.

Read aloud uses your browser’s speech feature. Your browser and selected voice determine how speech is processed. Do not put private information in chat.
TEXT],
            ['id' => 'browser', 'heading' => 'Cookies, settings and site operation', 'body' => <<<'TEXT'
The site uses session and security cookies for normal operation. Browser storage can remember settings such as appearance, motion, and whether you have seen the welcome screen. You can clear these in your browser; this may reset preferences.

When site analytics are enabled, the portfolio records aggregate counts such as daily page views and assistant requests. Those counters do not store your chat text. The server and hosting infrastructure can process technical information such as IP addresses and request metadata to deliver the site, limit abusive requests, or diagnose faults.
TEXT],
            ['id' => 'access', 'heading' => 'Access and retention', 'body' => <<<'TEXT'
Inquiry records are available to authorized site administrators. Hosting and infrastructure providers may process information to operate the site. If you leave this site for GitHub, LinkedIn, or a project demo, that service handles information under its own notice.

How long information is kept depends on whether the inquiry is still active, whether records are needed for follow-up or a dispute, and how long technical logs or backups remain necessary for site operation.
TEXT],
            ['id' => 'privacy-questions', 'heading' => 'Questions about your information', 'body' => 'Use the Contact page to ask a privacy question or request access to, correction of, or deletion of your information. Explain what you are asking about without including sensitive documents. For rules on using the site, see the Terms & Conditions.'],
        ],
    ],
    'terms-and-conditions' => [
        'title' => 'Terms & Conditions',
        'description' => 'What you can expect when browsing Burhan Ahmad’s portfolio, using its demos, or sending an inquiry.',
        'sections' => [
            ['id' => 'portfolio', 'heading' => 'What this site is for', 'body' => 'This portfolio showcases projects, case studies, technical articles, skills, and services. Interactive examples illustrate how a system works; they do not make real bookings, change real records, or provide professional advice.'],
            ['id' => 'use', 'heading' => 'Using the site', 'body' => 'You may browse the public pages and share links to them. Do not impersonate others, send spam or unlawful material, attempt to access restricted areas without permission, or interfere with normal site operation.'],
            ['id' => 'ownership', 'heading' => 'Content, code and third-party materials', 'body' => 'Copyright and other rights in text, images, logos, screenshots and code remain with their respective owners. If a linked repository includes a license, that license governs use of its code. A link, demo or screenshot is not permission to reuse third-party material.'],
            ['id' => 'accuracy', 'heading' => 'Project descriptions and linked sites', 'body' => 'Project status, screenshots and documentation can change. A case study does not necessarily describe a production service, and an answer from the portfolio assistant may be incomplete. Check the linked source for important details. External sites and services have their own terms and privacy practices.'],
            ['id' => 'inquiries', 'heading' => 'Project and service inquiries', 'body' => 'Sending a message is an inquiry. It does not confirm availability, reserve time, or create an agreement for paid work. Any scope, fees, delivery dates, or other commitments are agreed separately in writing.'],
            ['id' => 'changes', 'heading' => 'Changes and questions', 'body' => 'Pages and demos may change or become unavailable. Nothing in these terms takes away rights that applicable law does not allow us to exclude. If you have a question, use the Contact page. For information about data handling, read the Privacy Policy.'],
        ],
    ],
];
