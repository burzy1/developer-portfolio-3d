# DeveloperPortfolio

### Burhan Ahmad — Software Engineering Portfolio

![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql)
![Tests](https://img.shields.io/badge/Tests-145_Passed-success)
![Assertions](https://img.shields.io/badge/Assertions-1163-success)
![Status](https://img.shields.io/badge/Status-In_Development-blue)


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


## Latest Verification Results

Verified locally on December 6, 2026.

| Verification | Result |
|---|---|
| Laravel automated tests | 145 passed |
| Assertions | 1,163 passed |
| TypeScript validation | Passed |
| Production build | Passed |
| Modules transformed | 2,431 |
| Composer audit | No known vulnerabilities |
| NPM audit | 0 reported vulnerabilities |
| Test duration | 8.37 seconds |
| Build duration | 5.07 seconds |

## Project Insights

![Project Insights](docs/private-insights/dashboard.svg)

## Development Roadmap

- Professional repository documentation
- Automated repository analytics
- Interactive 3D developer workspace
- Three.js and React Three Fiber integration
- Interactive technology planets
- Advanced project visualization



## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [Admin API](docs/admin-api.md)
- [Release Checklist](docs/RELEASE.md)
- [Changelog](CHANGELOG.md)

## Developer

**Burhan Ahmad**

Software Engineering Student | Full-Stack Developer

- [GitHub](https://github.com/burzy1)
- [LinkedIn](https://www.linkedin.com/in/burhan-ahmad-9b1949333/)


## Immersive visual upgrade (unreleased candidate)

Route-specific projected 3D scenes, selectable technology planets, AI robot lab, original SVG fallbacks and a reversible 3D experience toggle are included in this candidate. Existing functionality is retained; this is a software-projected Canvas/CSS renderer, not Three.js/WebGL. See [visual architecture and verification](docs/IMMERSIVE-3D.md) and [installation guidance](START-HERE.md). Full regression testing is required before release.
