# Release checklist

- Back up MySQL and private media independently of Git. Preserve APP_KEY securely.
- Confirm all seven published projects and galleries, education, resume and certificate accuracy.
- Test 390px, 768px, 1440px widths, both themes, keyboard navigation, contact validation, assistant consent/reset/follow-ups, insights, and administrator access.
- Run full test suite, TypeScript, build and both audits. Do not publish on failure.
- Review staged filenames and secrets locally. Do not share tokens or cookie headers.
- Push to a private repository only after the review. Verify CI before tagging v1.0.0.
- Production: configure real HTTPS origin, cookies, mail, CSP, indexing, backups and monitoring. Verify performance and SEO on the real domain.

Remaining engineering work: page-specific Inertia data loading, optimized thumbnails, complete metadata ownership strategy, privacy policy review, and enforced CSP. These require dedicated regression and browser verification.
