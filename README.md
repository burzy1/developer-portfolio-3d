# DeveloperPortfolio

Personal software engineering portfolio for Burhan Ahmad. Laravel 13, Inertia, React, TypeScript, Tailwind CSS and MySQL.

## Capabilities

Published project case studies, academic records, certificates, public content, protected administrator workspace, private media, optional Gemini assistant, GitHub insights and aggregate analytics.

## Local setup

Use PHP 8.4, Composer 2 and Node.js 24 (CI target). Install dependencies with `composer install` and `npm ci`. Copy `.env.example` to `.env` for a **new installation only**, generate an application key, configure an empty MySQL database, run `php artisan migrate`, `php artisan wayfinder:generate --with-form`, and `npm run build`. Start with `php artisan serve`. Never overwrite an existing environment or run destructive migrations against existing data.

## Verification

Run `php artisan test` (isolated SQLite in-memory configuration), `npx tsc --noEmit`, `npm run build`, `composer audit`, and `npm audit`. Baseline before refinement: 145 passing tests, 1,163 assertions. Refinement results require a fresh run.

## Privacy and deployment

Source control excludes local environment files, database backups, private media and dependencies. A separate protected database/media backup is required for deployment. Production indexing and HTTPS protections must be configured and verified before launch. Gemini is optional and sends consented questions and matching published facts to Google.

See [release checklist](docs/RELEASE.md). This project is locally developed; production deployment is not claimed.
