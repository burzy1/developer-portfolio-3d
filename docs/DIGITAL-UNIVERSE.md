# Digital Universe — final enhancement candidate

## Features
- Home-only welcome overlay (1.8 seconds), one time per browser tab session; Skip and Escape, reduced-motion bypass, no redirect or fake network progress.
- Optional universe hub with six conventional Inertia links and AI assistant shortcut. The central low-poly mesh uses native WebGL, depth testing and lighting; drag, arrow keys, pause and angle reset. Fallback icon when WebGL is unavailable.
- Technology hologram selector: up to eight featured technologies from existing Inertia data, description, status and matching published project links. No invented skills or experience.
- Engineering roadmap: counts derived from existing public education, technology and project props. Existing project exhibition remains intact.
- Page transitions and assistant processing, speaking, answered and error styling. Browser speech and consent behavior preserved. Robot is animated artwork, not an articulated model.
- Existing classic-mode switch and reduced-motion support retained. No new npm dependencies, routes, migrations, external images or backend changes.

## Verification
Full TypeScript check passed against the uploaded project dependency files. The local headless Chromium environment did not expose WebGL; GPU rendering is unverified. The full Laravel build, regression suite and browser integration tests must be run locally. Three.js / React Three Fiber not installed because the npm registry could not be reached. The new hub uses native WebGL, not photorealistic GLB models; other scenes remain the existing Canvas/CSS implementation.

## Local acceptance checklist
1. Open home in a fresh tab: intro closes after approximately 1.8 seconds; Skip/Escape immediately dismiss it. Refresh: no repeat. Direct project links: no intro.
2. Launch universe; test all six stations, AI shortcut, drag and keyboard rotation, pause and reset. Disable WebGL to check fallback.
3. Select technologies; verify real matching project links. Check roadmap counts against visible portfolio data.
4. Test assistant local answer, optional Gemini consent, read aloud/stop, error state, and close.
5. Test classic mode, reduced-motion setting, dark/light modes, mobile widths, direct links, forms and admin access.
6. Run npm run types:check, npm run build, php artisan test. Review git diff before pushing. Do not publish a release until verified.
