<div align="center">

# Lokesh Agarwal — 3D Engineering Studio Portfolio

**Minimalist interactive 3D portfolio**  
React 19 · TypeScript 5.8 · Three.js (WebGL) · Tailwind CSS v4 · Vite 6

[![React 19](https://img.shields.io/badge/React-19.1-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL2-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](./LICENSE)

</div>

---

## Overview

Most 3D developer portfolios fall into one of two traps: free-roam WebGL toys that make it slow for a recruiter to find credentials, or dense walls of cards that hide the 3D canvas completely.

This portfolio puts a **3D developer workstation**, a **tactile 4×4 mechanical keycap deck** and **five camera chapters** inside one studio. Desktop cards leave room to interact with the scene; phones have a persistent chapter bar and camera framing above each card. The credentials and route demo remain usable without WebGL.

No `.glb` models or audio files are shipped: every bevelled mesh, monitor texture, keycap legend and switch sound is generated at runtime. Fonts are self-hosted through `@fontsource`, so the page makes no third-party request.

---

## Key engineering highlights

### 1. Three.js studio (`src/components/three/`)

- **Sculpted workstation**: procedural rounded-box geometry, a warm desk lamp (`SpotLight` + `PCFSoftShadowMap`) and a matte studio platform.
- **Two live Canvas2D monitors**: an ultrawide `1024×512` screen that redraws the selected project's code trace and topology, and a portrait screen with a C++20 loop. Textures are tagged sRGB and redrawn once the webfonts have loaded.
- **16 sculpted keycaps** (`C++`, `TS`, `JS`, `PY`, `RCT`, `RDX`, `3D`, `CSS`, `NDE`, `MDB`, `SQL`, `TST`, `AWS`, `DKR`, `PW`, `GIT`) with hover depression, spring rebound, physical keyboard bindings (`1–4`, `Q–R`, `A–F`, `Z–V`) and a WebAudio switch _thock_ (`src/audio/mechanicalSwitchAudio.ts`).
- **Live 3D Dijkstra lattice**: 10 icosahedral vertices beside a server monolith. Tap a destination vertex, choose one in the target selector, or use _New target_. The card shows the route, cost, and hops even without WebGL. The linear-scan solver (`dijkstraGraph3D.ts`) does not import three.js.
- **Raycast picking, projected hotspots and Free Cam**: hover/click picking runs only while the pointer is over the canvas; hotspot pins are projected every frame and written straight to the DOM (no React re-render per frame); `OrbitControls` powers a Free Cam mode.
- **Resilience**: adaptive pixel ratio, a lighter mobile rendering tier, WebGL context-loss handling, resource disposal on unmount, reduced-motion support, and a text fallback when WebGL is unavailable.

### 2. Recruiter-first tooling (`src/components/modals/`)

- **System topology modal**: animated SVG packet-flow inspector for each project's architecture.
- **30-second resume snapshot**: one screen with the stack grouped by honest level (core / familiar / exploring), competitive-programming profiles, selected work, copy-to-clipboard and a print stylesheet.
- **`⌘K` / `Ctrl+K` command palette**: keyboard navigation across chapters, camera modes, resume actions and external profiles.
- All three are real dialogs: `role="dialog"`, `aria-modal`, Escape to close, focus moved in, Tab trapped inside and focus restored on close.

### 3. Accessibility and performance

- Skip-proof semantics: `aria-current` on both chapter navs, labelled icon buttons, a `:focus-visible` ring, a polite live region for toasts.
- Touch: the canvas sets `touch-action: pan-y` outside Free Cam so a phone can still scroll the page.
- The 3D scene is lazy-loaded, so the first paint only ships the readable chapters.

---

## Chapters

| Chapter             | Station              | Behaviour                                                                                    |
| :------------------ | :------------------- | :------------------------------------------------------------------------------------------- |
| **`01 Studio`**     | Workstation overview | Wide studio shot, projected hotspot pins, compact intro card.                                |
| **`02 Stack`**      | 3D keycap deck       | Close-up on the 16 keycaps; click in 3D, tap the mini grid, or press the physical keys.      |
| **`03 Work`**       | Ultrawide monitor    | Camera moves to the monitor and the floating project tiles; includes the **Topology** modal. |
| **`04 Algorithms`** | Server & graph       | The 10-node Dijkstra lattice plus Codeforces, LeetCode and CodeChef profiles.                |
| **`05 Contact`**    | Studio horizon       | Email copy, mail launcher, resume snapshot and command-palette triggers.                     |

---

## Repository structure

```text
lokesh-portfolio/
├── .github/
│   ├── dependabot.yml               # weekly grouped dependency PRs
│   └── workflows/ci.yml             # format, lint, typecheck, tests, build, links, e2e
├── public/
│   ├── 404.html                     # Real 404 page (the site has no client routes)
│   ├── favicon.svg
│   ├── og-cover.png                 # 1200×630 social preview
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── audio/mechanicalSwitchAudio.ts
│   ├── components/
│   │   ├── layout/                  # StudioHeader, ChapterRail, error boundaries
│   │   ├── modals/                  # ArchitectureModal, CommandPalette, RecruiterBriefModal
│   │   ├── overlays/                # SceneHotspotsOverlay (imperative, zero re-renders)
│   │   ├── sections/                # Hero, Stack, Projects, Algorithms, Contact
│   │   └── three/                   # StudioWorldCanvas, cameraChapters, solver, textures
│   ├── config/
│   │   ├── portfolioData.ts         # Single source of truth for all content
│   │   └── sceneHotspots.ts         # Hotspot anchors (three-free)
│   ├── hooks/                       # useActiveChapterObserver, useDialog
│   ├── styles/index.css             # Tailwind v4 tokens, glass, print + reduced motion
│   ├── types/portfolio.ts
│   ├── utils/                       # clipboard, dates, hotspotStore
│   ├── App.tsx
│   └── main.tsx
├── CHANGELOG.md                     # what changed and why, for later review
├── e2e/smoke.spec.ts                # Playwright: no-WebGL fallback, dialogs, axe scan
├── scripts/check-links.mjs          # published-link checker used by CI
├── eslint.config.js                 # ESLint flat config
├── index.html                       # SEO, OpenGraph, Twitter card, JSON-LD Person
├── netlify.toml                     # Build + security/cache headers
├── playwright.config.ts
├── vercel.json                      # Build + security/cache headers
├── vite.config.ts
└── vitest.config.ts
```

---

## Getting started

**Prerequisites:** Node.js `>= 24` (see [`.nvmrc`](./.nvmrc)), with the npm it ships with.

```bash
npm install
npm run dev         # Vite dev server with HMR
npm run typecheck   # strict TypeScript
npm run build       # tsc -b && vite build -> dist/
npm run preview     # serve the production build
```

### Quality gates

```bash
npm run lint          # ESLint: types + React Hooks rules
npm run format        # Prettier, write mode
npm run format:check  # Prettier, check mode (what CI runs)
npm run test          # Vitest: solver, content integrity, clipboard, dialog focus
npm run test:e2e      # Playwright: no-WebGL fallback, dialogs, axe scan
npm run check:links   # every published link still resolves
npm run verify        # format:check + lint + typecheck + test + build
```

`npm run test:e2e` needs a browser once: `npx playwright install chromium`.
`check:links` skips the hosts that reject automated clients (Codeforces,
LeetCode, LinkedIn) and prints them so they can be checked by hand.

---

## Customising the content

Everything a recruiter reads lives in one typed file: [`src/config/portfolioData.ts`](./src/config/portfolioData.ts) — profile, 16 keycap skills (each with a `level` and a `proof` string), projects with their architecture graphs, and the competitive-programming profiles.

- `PROJECTS_DATA` is what the site renders: the 3D tiles, the monitor, the work
  chapter, the topology modal and the resume snapshot all read it. Keep it at four
  entries or fewer.
- `ARCHIVED_PROJECTS` holds projects that are not shown any more, so the copy can be
  restored or reused without digging through git history.
- The competitive-programming figures are typed by hand, not fetched. After re-checking
  all three profiles, update `CP_VERIFIED_ON`; the site prints that date under the list.
- Three things live outside this file and need a manual update when the projects change:
  the social descriptions in `index.html`, the social image `public/og-cover.png`
  (a 1200×630 capture of the hero), and the handles drawn on the portrait monitor in
  `src/components/three/proceduralTextures.ts`.
- The header opens the on-page resume snapshot. To offer a real file as well, drop
  the PDF in `public/resume.pdf` and set `PROFILE_DATA.resumePdfUrl` to `/resume.pdf`.

Content rules this repo follows, so the claims survive a click-through:

- Only projects actually built by the author are listed; forks are not.
- Skills carry an honest level: `core` (used in shipped work), `familiar`, `exploring`.
- No combined "problems solved" total — the platforms count differently, so a sum would be checkable and wrong.
- Competitive-programming figures are copied from the live profiles and linked.

---

## Deployment

The site is a single page with no client-side routes, so both configs ship **without** an SPA catch-all rewrite: unknown URLs return a real 404 instead of a soft-404 200.

1. **Vercel** — import the repository; `vercel.json` sets the Vite framework, `npm run build`, `dist`, immutable asset caching and security headers.
2. **Netlify** — import the repository; `netlify.toml` does the same.

The canonical origin is `https://lokesh-portfolio-one-green.vercel.app`, and it is
hard-coded in `index.html` (canonical, `og:url`, social images, JSON-LD),
`public/sitemap.xml` and `public/robots.txt`. If the domain ever changes, update
those three files together — `npm run check:links` will not catch a stale self-link,
because the origin's own paths are skipped until a deploy has published them.

---

## Author

**Lokesh Agarwal** — IIIT Una

- GitHub: [@luffy777-max](https://github.com/luffy777-max)
- LinkedIn: [lokesh-agarwal-iiitu](https://www.linkedin.com/in/lokesh-agarwal-iiitu)
- Codeforces: [@Luffy_x](https://codeforces.com/profile/Luffy_x) · LeetCode: [@Lokesh_777](https://leetcode.com/u/lokesh_777/) · CodeChef: [@colony_goal_23](https://www.codechef.com/users/colony_goal_23)
- Email: [lokeshagarwal7700@gmail.com](mailto:lokeshagarwal7700@gmail.com)

## License

Released under the [MIT License](./LICENSE).
