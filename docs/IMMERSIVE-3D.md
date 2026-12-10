# DeveloperPortfolio — Immersive visual upgrade

This is an unreleased candidate based on the actual Laravel project in Portfolio(2).zip, not a separate HTML portfolio. The existing backend, routes, data, project galleries, AI consent and GitHub workflows are retained. The frontend uses a dependency-free Canvas 2D software renderer that projects 3D coordinates, sorts geometry by depth and shades faces, plus CSS perspective. It is not a Three.js/WebGL or photorealistic GLB engine. Existing screens and forms remain usable; admin/auth/settings get a restrained depth treatment rather than moving 3D forms.

## Visual direction and assets

Cinematic navy, cyan, violet and warm gold, with layered surfaces and responsive rendering. Original local vector illustrations are in `public/immersive/`; they do not depend on external image hosts. Canvas-supported browsers show interactive geometry instead of the static scene fallback. The robot SVG is used directly in the AI lab, assistant launcher and chat header. Existing original portrait, project screenshots, certifications and resume are not replaced with generated photos.

| Page | Scene / image concept | Asset |
|---|---|---|
| Home | Developer desk, dual monitors, keyboard, mouse | workspace.svg |
| About | Stacked architectural layers | architecture.svg |
| Skills | Orbiting planets, grouped by published technology category | planets.svg |
| Projects & project details | Three floating exhibition panels; original project screenshots retained in cards and galleries | projects.svg |
| Certifications | Credential displays and seals | certificate.svg |
| Education | Stacked books and graduation motif | education.svg |
| Experience | Rising milestone blocks | trajectory.svg |
| Achievements | Gold award motif | trophy.svg |
| Services | Modular solution blocks | architecture.svg |
| Resume | Dimensional document | resume.svg |
| Blog & blog details | Library of books | education.svg |
| Insights | Illustrative 3D bars (not real statistics); original GitHub panel retains live data | analytics.svg |
| Contact | Smartphone and communication motif | contact.svg |
| AI laboratory | Small floating robot, orbit rings, existing assistant launch | robot.svg |

## Interaction and accessibility

Drag the scene horizontally or vertically, or focus the canvas and use arrow keys. Select a skill planet directly or use the adjacent accessible category buttons. Pause/resume rotation and reset the camera using the scene controls. Published technology names come from existing Inertia props, not from fabricated proficiency values. The 3D experience toggle returns to the original public layout and remembers the setting locally. Reduced-motion preferences stop automatic scene rotation and most decorative motion; off-screen or hidden tabs skip drawing. Static illustration fallbacks are available if a Canvas context cannot be obtained. Existing theme toggle, forms, navigation and assistant consent remain available.

## Verification performed in preparation

- Full TypeScript check (`tsc --noEmit`) passed using dependency declarations and JavaScript modules from the uploaded archive.
- Isolated Chromium renderer test drew all 13 distinct scene types with nonempty output and no script exceptions. `DeveloperPortfolio_3D_Visual_Preview.png` is the isolated rendered scene gallery, not a screenshot of a running Laravel app.
- Original Laravel backend and GitHub workflow files were not edited.
- Full application production build, PHP tests, end-to-end browser tests, mobile interaction checks, and live data checks must still be run on Windows. The uploaded dependency binaries were Windows-specific; the preparation environment does not have the required Laravel PHP extensions. The historical 145 tests / 1,163 assertions are not a new test result for this candidate.

## Release guidance

Do not create the v2.0.0 GitHub tag yet. Run the full checks and review the result first. Keep the v1.0.0 tag intact.
