# Changelog

A record of what changed and why, kept for later review. Newest entry first.

## 2026-12-29 — Production-readiness pass

One commit on top of `584ee2a`. It was written in two steps: a first pass, then
a sceptical review of that pass which fixed its faults before anything was pushed.
Both are described here so the reasoning is not lost.

### What changed

**Metadata and deployment**

- Absolute `canonical`, `og:url`, social image URLs and image alt text in `index.html`.
- JSON-LD `Person` gained a `url`. `affiliation` (IIIT Una) is kept; there is no
  `alumniOf`, because the author is a current student.
- New `public/sitemap.xml` (one URL, no optional fields) and a `Sitemap:` line in
  `public/robots.txt`.
- `public/og-cover.png` re-rendered from the current hero at 1200×630.
- `Permissions-Policy` header on both hosts. HSTS is set in `netlify.toml` only:
  Vercel already sends `max-age=63072000; includeSubDomains; preload` by default.
- `vite.config.ts` reads only `HOST` and `PORT`.
- Node 24 in `engines`, `.nvmrc` and CI.

**Content**

- The hero bio now leads with Rank Pilot.
- Competitive-programming figures were re-read from the live profiles on
  29 Dec 2026: LeetCode 850 solved / 128 hard, CodeChef 1640 (peak 1762),
  Codeforces 1247 (peak 1293).
- One date, `CP_VERIFIED_ON` in `src/config/portfolioData.ts`, is printed under
  the figures. Update it after re-checking all three profiles.
- State Suite and Currency Converter moved to `ARCHIVED_PROJECTS`, which nothing
  renders. `PROJECTS_DATA` holds the two shown projects.
- The "N Projects" pin in the 3D scene follows `PROJECTS_DATA.length`.
- Codeforces (`Luffy_x`) and LeetCode (`Lokesh_777`) handles use their canonical
  capitalisation everywhere, including the texture on the small 3D monitor.
- The header button reads "Resume snapshot". Setting `PROFILE_DATA.resumePdfUrl`
  adds a PDF download link next to it.

**Bugs fixed**

- The clipboard fallback no longer leaves its hidden textarea behind when
  `execCommand` throws.
- Pressing the already-selected keycap plays the bounce and the switch sound again.
- The 3D render loop stops while a dialog covers the canvas and resumes on close.
- The floating project tiles are centred for any project count.

**Accessibility**

- "Skip to content" link as the first tab stop.
- Dialogs are mounted only while open. The focus trap pulls focus back inside in
  both directions and returns it to the trigger on close.
- Command palette options stay out of the tab order.
- Keycap chips and project links have accessible names that contain their
  visible text.

**Tooling and CI**

- ESLint 10 with typescript-eslint and react-hooks, Prettier, Vitest (29 tests),
  Playwright with axe (9 tests), Dependabot.
- `scripts/check-links.mjs` checks every published link and retries a dropped
  connection or a 5xx once before failing.
- CI runs format check, lint, typecheck, unit tests, build, link check and the
  browser tests, with `permissions`, `concurrency` and SHA-pinned actions.
- `tsconfig.json` enables `noUnusedLocals` and `noUnusedParameters`.
- Prettier reformatted about 25 files, so the diff is much larger than the logic
  changes.

### Faults the review found in the first pass

Each of these was fixed before the commit was finalised.

| Fault                                                                                                 | How it was found                                                         | Fix                                                                             |
| :---------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| A unit test compared a date against the machine's local date, so it failed on UTC machines such as CI | Ran the tests with `TZ=UTC` while it was 29 Dec in IST and 28 Dec in UTC | Test removed; a single `CP_VERIFIED_ON` date is only checked for being valid    |
| The 3D pin still said "4 Projects" beside two tiles                                                   | Screenshot of the scene                                                  | Count derived from `PROJECTS_DATA`                                              |
| The 3D monitor still printed `@luffy_x`; LeetCode handle had the wrong case                           | Codeforces API and LeetCode GraphQL                                      | Display text corrected in four files                                            |
| The social image still showed four tiles and the old "Resume" button                                  | Opened `og-cover.png`                                                    | Image re-rendered                                                               |
| JSON-LD called a current student an alumnus and used the site screenshot as the person's photo        | Read `index.html`                                                        | `alumniOf` and `image` removed                                                  |
| The added 1-year HSTS header was weaker than the one Vercel already sends                             | Fetched the live site's headers                                          | Line removed from `vercel.json`                                                 |
| The "figures checked" stamp showed the newest of three dates, overstating how fresh the others were   | Read the reducer                                                         | One date for all three                                                          |
| The smoke test hard-coded two project names and a count of 2                                          | Read `e2e/smoke.spec.ts`                                                 | Reads the shown and archived lists from the content file                        |
| A unit test forced unique indexes across archived projects, so a new project could not be `03`        | Read `portfolioData.test.ts`                                             | Checks that shown projects are numbered 01…N in order                           |
| The link checker failed the build on a single dropped connection                                      | It failed once on `threejs.org`, then passed three times in a row        | One retry for network errors and 5xx; a 404 still fails immediately             |
| `vite.config.ts` still read tool-specific environment names the first pass claimed to have removed    | Read the file against its own commit message                             | Reads `HOST` and `PORT` only                                                    |
| The agreed hero-bio rewrite had been skipped without saying so                                        | Compared the result with the agreed scope                                | Bio rewritten                                                                   |
| Dead code and misleading comments                                                                     | Read the diff                                                            | Removed: unused `open` props, a no-op ESLint block, a duplicate focus call etc. |

### Deliberately left alone

- **CI actions stay pinned to v4** (`checkout`, `setup-node`, `upload-artifact`).
  v7 is current and v4 runs on the Node 20 runtime. Dependabot will open pull
  requests for these, and CI will test them there.
- **`@types/node` stays at 22** while the engine is Node 24. Dev-only; no effect
  on the deployed site.
- **The Work chapter card covers the right third of the 3D monitor** at desktop
  width, hiding the topology drawn on it. This predates this pass.
- **External repository READMEs** were not touched.

### To do after this lands

- Add the two new projects to `PROJECTS_DATA`. Then update the social descriptions
  in `index.html` if needed and re-render `public/og-cover.png`.
- Add `public/resume.pdf` and set `PROFILE_DATA.resumePdfUrl` to `/resume.pdf`.
- Re-check the three competitive-programming profiles from time to time and bump
  `CP_VERIFIED_ON`. Codeforces, LeetCode and LinkedIn links must be checked by
  hand, because those sites block the link checker.
- Watch the first CI run on GitHub: the workflow could not be run locally.
- Review Dependabot's pull requests, starting with the CI action upgrades.

### How it was verified

Run on Node 24 before committing:

- `npm run verify` (format check, lint, typecheck, 29 unit tests, production
  build), including once with `TZ=UTC`.
- `npm run check:links`: 20 links ok, 3 skipped for manual checking, 0 failed.
- `npm run test:e2e`: 9 browser tests, including three accessibility scans.
- The 3D scene was loaded in a real WebGL browser (software rendering) and
  compared chapter by chapter with the previous commit. The only visual
  differences are the ones listed under "Content" above.
