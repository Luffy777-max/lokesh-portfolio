<div align="center">

# Lokesh Agarwal — 3D Engineering Studio Portfolio

**Minimalist Interactive 3D Software Development Engineer (SDE) Portfolio**  
Built with React 19, TypeScript, Three.js (WebGL), Tailwind CSS v4, and WebAudio.

[![React 19](https://img.shields.io/badge/React-19.1-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL2-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](./LICENSE)

</div>

---

## Overview

Most 3D developer portfolios fall into one of two traps: free-roam WebGL games that make it slow for SDE recruiters to find credentials, or dense walls of UI cards that completely obscure the 3D canvas.

This portfolio unifies a **3D Developer Workstation**, a **Tactile 4×4 3D Mechanical Keycap Deck**, and **5-Chapter Cinematic Camera Choreography** inside one calm, high-contrast studio scene—leaving **~65% of the viewport open and directly interactive** at every scroll chapter while keeping recruiter scanability effortless.

Zero external `.glb` models or audio files are required: every 3D beveled geometry, HiDPI monitor texture, keycap legend, and mechanical switch sound is procedurally generated at runtime.

---

## Key Engineering Highlights

### 1. Unified Three.js WebGL Studio (`src/components/three/`)
- **Sculpted Beveled Workstation**: Procedural rounded-rectangle `ExtrudeGeometry` desk slab, brushed titanium legs, cantilevered warm-LED studio desk lamp (`SpotLight` + `PCFSoftShadowMap`), and matte studio platform.
- **Dynamic HiDPI Dual 3D Monitors**:
  - **Ultrawide Main System Monitor (`1024×512` `CanvasTexture`)**: Dynamically redraws live execution traces and node-edge system architecture topologies whenever you switch projects.
  - **Portrait Runtime Monitor (`420×720` `CanvasTexture`)**: Displays a C++20 `while (alive)` engineering loop and contest verdict telemetry.
- **Tactile 4×4 3D Mechanical Keycap Macro-Deck**:
  - 16 sculpted 3D keycaps (`C++`, `TS`, `JS`, `PY`, `RCT`, `NXT`, `3D`, `CSS`, `NDE`, `MDB`, `SQL`, `RDS`, `AWS`, `DKR`, `PW`, `JVA`) with glowing under-switch stems.
  - Real-time hover depression, click spring-rebound physics, physical keyboard bindings (`1–4`, `Q–R`, `A–F`, `Z–V`), and procedural WebAudio mechanical switch *thock* synthesis (`src/audio/mechanicalSwitchAudio.ts`).
- **Live 3D Dijkstra Shortest-Path Graph Lattice**:
  - 10 interconnected 3D icosahedral vertices beside a compute server monolith running a live weighted Dijkstra (`O((V + E) log V)`) shortest-path pulse in 3D space—click any 3D vertex sphere to route a new target live.
- **Direct Raycast Picking + Projected 3D Hotspots**:
  - Native smooth page scrolling works seamlessly alongside direct 3D raycast hover/click picking across keycaps, monitors, floating project tiles, and 3D graph vertices, plus `OrbitControls` **Free Cam** mode for 360° studio inspection.

### 2. Recruiter-First SDE Tooling (`src/components/modals/`)
- **Interactive System Topology Modal**: On-demand animated SVG packet-flow architecture inspector for distributed backend systems (e.g., **Rank Pilot** async Browserbase Playwright + Gemini AI worker pipeline & stale-job recovery watchdog).
- **30-Second SDE Resume Snapshot**: Single-screen printable and 1-click copyable candidate summary covering IIIT Una education, production stack, competitive programming credentials, and flagship systems.
- **`⌘K` / `Ctrl+K` Command Palette**: Keyboard-driven navigation across all 3D chapters, camera modes, resume actions, and external profiles.

---

## Page / Chapter Choreography

| Chapter | Station Focus | Camera Framing & Interactive Behavior |
| :--- | :--- | :--- |
| **`01 Studio`** | Workstation Overview | Wide studio shot on center-right; floating 3D-to-2D spatial hotspot pins (`3D Keycap Deck`, `System Monitor`, `3D Graph Engine`); compact left intro card. |
| **`02 Stack`** | 3D Keycap Macro-Deck | Isometric close-up on the 16 3D mechanical keycaps; click keys in 3D, tap the synced 4×4 mini grid, or press physical keyboard shortcuts. |
| **`03 Work`** | Ultrawide 3D Monitor | UI card alternates to the right while the camera zooms into the Ultrawide 3D Monitor & 4 floating 3D project tiles on the left; includes **`Topology`** modal trigger. |
| **`04 Algorithms`** | 3D Server & Graph | Camera glides right to the 3D compute monolith & 10-node Dijkstra lattice; showcases Codeforces (`@luffy_x`), LeetCode (`@lokesh_777`), and CodeChef (`@colony_goal_23`). |
| **`05 Contact`** | Studio Horizon | High-altitude studio panorama with 1-click email copy (`lokeshagarwal7700@gmail.com`), direct mail launcher, and resume snapshot trigger. |

---

## Repository Structure

```text
lokesh-portfolio/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml          # Automated GitHub Pages CI/CD workflow
├── public/
│   ├── favicon.svg                   # Custom LA vector brand icon
│   └── robots.txt                    # Search crawler rules
├── src/
│   ├── audio/
│   │   └── mechanicalSwitchAudio.ts  # WebAudio mechanical switch sound synthesizer
│   ├── components/
│   │   ├── layout/
│   │   │   ├── ChapterRail.tsx       # Right-edge 01–05 camera chapter rail
│   │   │   └── StudioHeader.tsx      # Floating top bar, Free Cam & sound controls
│   │   ├── modals/
│   │   │   ├── ArchitectureModal.tsx # Interactive distributed system topology modal
│   │   │   ├── CommandPalette.tsx    # ⌘K / Ctrl+K developer command palette
│   │   │   └── RecruiterBriefModal.tsx # Printable/copyable 30s SDE resume modal
│   │   ├── overlays/
│   │   │   └── SceneHotspotsOverlay.tsx # 3D-to-2D projected clickable spatial pins
│   │   ├── sections/
│   │   │   ├── HeroChapter.tsx       # Chapter 01: Workstation overview
│   │   │   ├── StackChapter.tsx      # Chapter 02: Tactile 3D mechanical keycap stack
│   │   │   ├── ProjectsChapter.tsx   # Chapter 03: Selected systems & live 3D monitor
│   │   │   ├── AlgorithmsChapter.tsx # Chapter 04: Competitive programming & 3D Dijkstra
│   │   │   └── ContactChapter.tsx    # Chapter 05: Direct contact & hiring uplink
│   │   └── three/
│   │       ├── StudioWorldCanvas.tsx # Core Three.js WebGL scene, lighting & raycasting
│   │       ├── cameraChapters.ts     # 5-chapter camera keyframes & 3D hotspot anchors
│   │       ├── dijkstraGraph3D.ts    # 3D graph vertices, edges & Dijkstra solver
│   │       ├── geometryHelpers.ts    # Sculpted beveled 3D box generator
│   │       └── proceduralTextures.ts # HiDPI Canvas2D textures for keycaps & monitors
│   ├── config/
│   │   └── portfolioData.ts          # Single source of truth for profile, skills & projects
│   ├── hooks/
│   │   └── useActiveChapterObserver.ts # IntersectionObserver driving scroll camera chapters
│   ├── styles/
│   │   └── index.css                 # Tailwind CSS v4 tokens & frosted studio glass
│   ├── types/
│   │   └── portfolio.ts              # Strict TypeScript interfaces
│   ├── App.tsx                       # Root application orchestrator
│   └── main.tsx                      # React 19 entry point
├── .env.example                      # Optional base path override template
├── .gitignore                        # Node, Vite & editor ignore rules
├── index.html                        # HTML entry with SEO & OpenGraph metadata
├── LICENSE                           # MIT License
├── netlify.toml                      # Zero-config Netlify SPA deployment settings
├── package.json                      # Scripts & dependencies
├── tsconfig.json                     # Strict TypeScript configuration
├── vercel.json                       # Zero-config Vercel SPA deployment settings
└── vite.config.ts                    # Vite bundler & manual vendor chunk splitting
```

---

## Getting Started Locally

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

### Installation & Dev Server

```bash
# Install dependencies
npm install

# Start Vite development server with HMR
npm run dev
```

### Type-Check & Production Build

```bash
# Run strict TypeScript check
npm run typecheck

# Build optimized production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Customizing Portfolio Data

All personal info, social handles, 16 mechanical keycap skills, projects, monitor code traces, system topology graphs, and competitive programming profiles live in a single typed file:

- [`src/config/portfolioData.ts`](./src/config/portfolioData.ts)

---

## Deployment

This repository includes zero-config deployment files for all major platforms (including deploying directly from a **Private** GitHub repository on Vercel or Netlify):

1. **Vercel (Recommended — Supports Private Repos Free)**:
   - Visit [vercel.com/new](https://vercel.com/new) and import `Luffy777-max/lokesh-portfolio`.
   - `vercel.json` automatically configures `vite`, `npm run build`, `dist`, SPA rewrites, and immutable asset cache headers.
2. **Netlify (Supports Private Repos Free)**:
   - Import `Luffy777-max/lokesh-portfolio` in Netlify; `netlify.toml` configures build and SPA redirects automatically.
3. **GitHub Pages**:
   - When the repository is public (or on GitHub Pro/Enterprise for private Pages), enable **Settings → Pages → Source: GitHub Actions**. `.github/workflows/deploy-pages.yml` automatically sets `VITE_BASE_PATH` and deploys on every push to `main`.

---

## Author

**Lokesh Agarwal** — IIIT Una  
- GitHub: [@luffy777-max](https://github.com/luffy777-max)  
- LinkedIn: [lokesh-agarwal-iiitu](https://www.linkedin.com/in/lokesh-agarwal-iiitu)  
- Codeforces: [@luffy_x](https://codeforces.com/profile/luffy_x) • LeetCode: [@lokesh_777](https://leetcode.com/u/lokesh_777/) • CodeChef: [@colony_goal_23](https://www.codechef.com/users/colony_goal_23)  
- Email: [lokeshagarwal7700@gmail.com](mailto:lokeshagarwal7700@gmail.com)

## License

Released under the [MIT License](./LICENSE).
