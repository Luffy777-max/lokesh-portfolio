import { ChapterId, CPProfile, KeycapSkill, ProjectItem, SkillLevel } from '../types/portfolio';
import { formatIsoDate } from '../utils/dates';

export const CHAPTERS: { id: ChapterId; index: string; label: string; station: string }[] = [
  { id: 'hero', index: '01', label: 'Studio', station: 'Workstation Overview' },
  { id: 'stack', index: '02', label: 'Stack', station: '3D Keycap Deck' },
  { id: 'projects', index: '03', label: 'Work', station: 'Ultrawide Monitor' },
  { id: 'algorithms', index: '04', label: 'Algorithms', station: '3D Graph Lattice' },
  { id: 'contact', index: '05', label: 'Contact', station: 'Studio Horizon' },
];

export const PROFILE_DATA = {
  name: 'Lokesh Agarwal',
  role: 'Full-Stack Developer',
  institution: 'IIIT Una',
  fullInstitution: 'Indian Institute of Information Technology, Una',
  availability: 'Open to SDE Internships & Roles',
  email: 'lokeshagarwal7700@gmail.com',
  /**
   * Add a PDF at `public/resume.pdf` and set this to '/resume.pdf' to show a
   * download link beside the on-page resume snapshot. Empty = no link.
   */
  resumePdfUrl: '',
  quote: 'Every wrong answer is one step closer to Accepted.',
  shortBio:
    'I built and deployed Rank Pilot, an SEO audit and rank tracker: React and TypeScript on the front, Node.js and MongoDB on the back, with JWT auth, rate limits, background jobs, a daily cron and integration tests. Outside product work I compete on Codeforces, LeetCode and CodeChef.',
  links: {
    github: 'https://github.com/luffy777-max',
    linkedin: 'https://www.linkedin.com/in/lokesh-agarwal-iiitu',
    codeforces: 'https://codeforces.com/profile/Luffy_x',
    leetcode: 'https://leetcode.com/u/lokesh_777/',
    email: 'mailto:lokeshagarwal7700@gmail.com',
  },
};

/**
 * The day the figures in CP_PROFILES were last copied from the live profiles.
 * Re-check all three together, then change this one date (YYYY-MM-DD).
 */
export const CP_VERIFIED_ON = '2026-12-29';

/**
 * Shown under the competitive-programming list. The site deliberately does not
 * publish a combined "problems solved" total: the platforms count differently,
 * so a sum would be a number a recruiter could disprove by clicking through.
 */
export const CP_VERIFICATION_NOTE = `Figures copied from each profile on ${formatIsoDate(CP_VERIFIED_ON)} — open a link for the current number.`;

/**
 * 16 sculpted keycaps on the 4x4 studio deck. `level` is deliberately honest:
 * core = used in shipped work, familiar = comfortable, exploring = learning.
 * `proof` says where the skill is actually used, or that nothing is shipped yet.
 */
export const KEYCAP_SKILLS: KeycapSkill[] = [
  {
    id: 'cpp',
    keyLabel: 'C++',
    keyBind: '1',
    name: 'C++20 & STL',
    category: 'Languages',
    level: 'core',
    accent: '#38bdf8',
    summary:
      'My contest language: STL, graphs, dynamic programming and number theory under a time limit.',
    proof: 'Codeforces @Luffy_x (Pupil, 1293 peak) and LeetCode @Lokesh_777',
  },
  {
    id: 'ts',
    keyLabel: 'TS',
    keyBind: '2',
    name: 'TypeScript',
    category: 'Languages',
    level: 'core',
    accent: '#60a5fa',
    summary:
      'Types first, then code. Shared interfaces between the API and the front end keep refactors honest.',
    proof: 'Rank Pilot front end',
  },
  {
    id: 'js',
    keyLabel: 'JS',
    keyBind: '3',
    name: 'JavaScript (ES2024)',
    category: 'Languages',
    level: 'core',
    accent: '#fbbf24',
    summary: 'The language everything else runs on: closures, async, the event loop, and the DOM.',
    proof: 'Rank Pilot API and workers; Flappy Bird',
  },
  {
    id: 'py',
    keyLabel: 'PY',
    keyBind: '4',
    name: 'Python',
    category: 'Languages',
    level: 'familiar',
    accent: '#34d399',
    summary:
      'Scripts, quick experiments and anything where the answer matters more than the runtime.',
    proof: 'Scripts and practice — nothing shipped on it yet',
  },
  {
    id: 'react',
    keyLabel: 'RCT',
    keyBind: 'Q',
    name: 'React 19',
    category: 'Frontend',
    level: 'core',
    accent: '#22d3ee',
    summary:
      'Components, hooks and state that stays predictable. Context or Redux Toolkit by size, not by habit.',
    proof: 'Rank Pilot dashboard, Redux-Toolkit-Todo, TodoContextLocal',
  },
  {
    id: 'redux',
    keyLabel: 'RDX',
    keyBind: 'W',
    name: 'Redux Toolkit',
    category: 'Frontend',
    level: 'familiar',
    accent: '#a5b4fc',
    summary:
      'Slices, selectors and Immer-backed updates, written side by side with a Context version of the same app.',
    proof: 'Redux-Toolkit-Todo',
  },
  {
    id: 'three',
    keyLabel: '3D',
    keyBind: 'E',
    name: 'Three.js & WebGL',
    category: 'Frontend',
    level: 'core',
    accent: '#a5b4fc',
    summary:
      'Procedural geometry, canvas textures, raycasting and camera choreography, all generated at runtime.',
    proof: 'This site',
  },
  {
    id: 'tw',
    keyLabel: 'CSS',
    keyBind: 'R',
    name: 'Tailwind CSS v4',
    category: 'Frontend',
    level: 'core',
    accent: '#2dd4bf',
    summary:
      'Utility-first styling with a small token layer, so spacing and colour stay consistent.',
    proof: 'Rank Pilot and ThemeSwitcher',
  },
  {
    id: 'node',
    keyLabel: 'NDE',
    keyBind: 'A',
    name: 'Node.js & Express 5',
    category: 'Backend & Data',
    level: 'core',
    accent: '#4ade80',
    summary:
      'REST APIs, JWT auth, rate-limit buckets and background workers. Long work never holds a connection open.',
    proof: 'Rank Pilot API',
  },
  {
    id: 'mongo',
    keyLabel: 'MDB',
    keyBind: 'S',
    name: 'MongoDB',
    category: 'Backend & Data',
    level: 'core',
    accent: '#22c55e',
    summary: 'Document schemas, indexes and aggregation, with an in-memory instance for tests.',
    proof: 'Rank Pilot persistence and test harness',
  },
  {
    id: 'sql',
    keyLabel: 'SQL',
    keyBind: 'D',
    name: 'PostgreSQL & MySQL',
    category: 'Backend & Data',
    level: 'familiar',
    accent: '#93c5fd',
    summary: 'Joins, indexes and query plans. Comfortable with the basics, not yet battle-tested.',
    proof: 'Practice and coursework — nothing shipped on it yet',
  },
  {
    id: 'test',
    keyLabel: 'TST',
    keyBind: 'F',
    name: 'Automated Testing',
    category: 'Backend & Data',
    level: 'familiar',
    accent: '#f0abfc',
    summary: 'Integration tests that run against a real database without touching the network.',
    proof: 'Rank Pilot node:test suite on in-memory MongoDB',
  },
  {
    id: 'aws',
    keyLabel: 'AWS',
    keyBind: 'Z',
    name: 'AWS Cloud',
    category: 'Cloud & Infra',
    level: 'exploring',
    accent: '#fb923c',
    summary:
      'Working through the core services and deployment basics. Learning, not shipping on it yet.',
    proof: 'Learning — nothing deployed on it yet',
  },
  {
    id: 'docker',
    keyLabel: 'DKR',
    keyBind: 'X',
    name: 'Docker',
    category: 'Cloud & Infra',
    level: 'familiar',
    accent: '#38bdf8',
    summary:
      'Containerising an app and its dependencies so it runs the same on my machine and in CI.',
    proof: 'Local and CI images — no production deployment yet',
  },
  {
    id: 'pw',
    keyLabel: 'PW',
    keyBind: 'C',
    name: 'Playwright & Browserbase',
    category: 'Cloud & Infra',
    level: 'core',
    accent: '#34d399',
    summary:
      'Driving a real cloud browser to render pages and read search results the way a user sees them.',
    proof: 'Rank Pilot scraping and rank checks',
  },
  {
    id: 'git',
    keyLabel: 'GIT',
    keyBind: 'V',
    name: 'Git & CI/CD',
    category: 'Cloud & Infra',
    level: 'core',
    accent: '#fda4af',
    summary: 'Branches, pull requests, GitHub Actions and a commit history that explains itself.',
    proof: 'Every repository on my GitHub profile',
  },
];

const RANK_PILOT: ProjectItem = {
  id: 'rank-pilot',
  index: '01',
  shortTitle: 'Rank Pilot',
  title: 'Rank Pilot — SEO Audit & Rank Tracker',
  subtitle: 'Async cloud-browser audits, Gemini scoring and a daily rank cron',
  category: 'Full-Stack Web Application',
  status: 'Live app',
  summary:
    'Crawls any public page in a real cloud browser, scores it with an LLM, and tracks where a domain ranks on Google for the keywords you care about, re-checked on a daily schedule.',
  engineeringHighlights: [
    'An audit request answers immediately and the browser work continues after the response; the client polls until the job finishes.',
    'Jobs that have been running for more than ten minutes are marked failed at start-up and every five minutes, so nothing stays “processing” forever.',
    'Integration tests run against an in-memory MongoDB and never call Browserbase or Gemini.',
  ],
  metrics: [
    { label: 'Audit flow', value: 'Async + poll' },
    { label: 'Free audits', value: '5 / day' },
    { label: 'Tests', value: 'In-mem DB' },
  ],
  techStack: [
    'React 19',
    'TypeScript',
    'Vite',
    'Tailwind CSS',
    'Node.js',
    'Express 5',
    'MongoDB',
    'Browserbase',
    'Playwright',
    'Gemini',
    'JWT',
    'Vercel',
  ],
  repoUrl: 'https://github.com/Luffy777-max/seo-rank-tracker',
  liveUrl: 'https://seo-rank-tracker-liart.vercel.app',
  accentColor: '#38bdf8',
  monitorCodeLines: [
    '// rank-pilot :: services/backgroundJobs.js',
    'POST /api/analysis/analyze -> processing',
    '[quota] Daily allowance reserved (5/day)',
    '[browserbase] Remote Chromium connected',
    '[serp] Rank #4 tracked for "example keyword"',
    '[gemini] Page score 78/100 stored',
    '[cron] 06:00 UTC re-check queued',
  ],
  architecture: {
    summary:
      'One Node process, two roles: the API accepts and validates a request, then the browser work continues in the background after the response is sent, with a cron job re-checking rankings.',
    nodes: [
      {
        id: 'client',
        label: 'React 19 + TS',
        sublabel: 'Polling & CSV export',
        role: 'client',
        x: 11,
        y: 48,
        details:
          'Typed API client, status polling until a job completes, score views and CSV export.',
        metrics: 'Vite + Tailwind',
      },
      {
        id: 'gateway',
        label: 'Express 5 API',
        sublabel: 'JWT + rate limits',
        role: 'gateway',
        x: 37,
        y: 48,
        details:
          'Auth, validation, public-URL-only checks and the daily quota. An audit request answers straight away with a processing status.',
        metrics: 'Stateless JWT',
      },
      {
        id: 'worker',
        label: 'Background work',
        sublabel: 'In-process + recovery',
        role: 'worker',
        x: 62,
        y: 24,
        details:
          'Runs after the response is sent: drives the browser session, scores the page, and marks jobs that ran for more than ten minutes as failed.',
        metrics: 'Needs a long-running host',
      },
      {
        id: 'db',
        label: 'MongoDB',
        sublabel: 'Audits & rank history',
        role: 'database',
        x: 62,
        y: 74,
        details:
          'Users, audits, keywords and ranking history. Tests run against an in-memory copy.',
        metrics: 'Indexed schemas',
      },
      {
        id: 'browserbase',
        label: 'Browserbase',
        sublabel: 'Cloud Playwright',
        role: 'external',
        x: 89,
        y: 24,
        details: 'Renders the page in a real cloud browser and reads the search results pages.',
        metrics: 'Real Chromium',
      },
      {
        id: 'gemini',
        label: 'Gemini',
        sublabel: 'Page scoring',
        role: 'external',
        x: 89,
        y: 72,
        details: 'Turns the extracted page data into a score and a list of concrete fixes.',
        metrics: 'Called by the worker',
      },
    ],
    edges: [
      { from: 'client', to: 'gateway', protocol: 'REST + poll' },
      { from: 'gateway', to: 'worker', protocol: 'In-process job' },
      { from: 'gateway', to: 'db', protocol: 'Mongoose' },
      { from: 'worker', to: 'browserbase', protocol: 'Playwright' },
      { from: 'worker', to: 'gemini', protocol: 'Page data' },
      { from: 'worker', to: 'db', protocol: 'Write result' },
    ],
  },
};

const STATE_SUITE: ProjectItem = {
  id: 'state-suite',
  index: '03',
  shortTitle: 'State Suite',
  title: 'State Suite — the same todo app, four ways',
  subtitle: 'Redux Toolkit against Context, written side by side',
  category: 'Frontend Architecture',
  status: 'Learning builds',
  summary:
    'The same todo problem solved several ways: Redux Toolkit slices, Context with a reducer, a minimal context and a theme switcher. Built to understand the trade-offs by writing both sides.',
  engineeringHighlights: [
    'Narrow slice selectors keep a single list row from re-rendering the whole tree.',
    'State is persisted to localStorage and hydrated on boot without a flash.',
    'The same UI is reused across stores, so the comparison is fair.',
  ],
  metrics: [
    { label: 'Repositories', value: '4' },
    { label: 'Approaches', value: 'RTK + Context' },
    { label: 'Backends', value: '0' },
  ],
  techStack: ['React', 'Redux Toolkit', 'Context API', 'JavaScript', 'Tailwind CSS', 'Vite'],
  repoUrl: 'https://github.com/Luffy777-max/Redux-Toolkit-Todo',
  accentColor: '#a5b4fc',
  monitorCodeLines: [
    '// store/todoSlice.js :: Redux Toolkit',
    'dispatch(addTodo({ id: nanoid(), text }))',
    '[immer] Structural sharing state transition',
    '[selector] 1 subscribed row updated',
    '[storage] Snapshot synced to localStorage',
  ],
  architecture: {
    summary:
      'A one-way store pipeline with Immer structural sharing and a small persistence adapter.',
    nodes: [
      {
        id: 'view',
        label: 'React components',
        sublabel: 'Scoped selectors',
        role: 'client',
        x: 16,
        y: 48,
        details: 'Each row subscribes to a narrow slice, so a single change re-renders one row.',
        metrics: 'Minimal re-render',
      },
      {
        id: 'rtk',
        label: 'RTK slice',
        sublabel: 'Immer immutability',
        role: 'service',
        x: 50,
        y: 48,
        details: 'Action creators and reducers in one place, with structural sharing for free.',
        metrics: 'Predictable',
      },
      {
        id: 'persist',
        label: 'Storage adapter',
        sublabel: 'localStorage sync',
        role: 'database',
        x: 84,
        y: 48,
        details:
          'Writes a snapshot on change and hydrates it on boot, with a fallback for bad data.',
        metrics: 'Offline ready',
      },
    ],
    edges: [
      { from: 'view', to: 'rtk', protocol: 'Dispatch' },
      { from: 'rtk', to: 'persist', protocol: 'Persist' },
    ],
  },
};

const FLAPPY_BIRD: ProjectItem = {
  id: 'flappy-bird',
  index: '02',
  shortTitle: 'Flappy Bird',
  title: 'Flappy Bird — vanilla JavaScript, deployed',
  subtitle: 'Game loop, collision detection and a restart cycle, no framework',
  category: 'Browser Game',
  status: 'Live demo',
  summary:
    'A browser clone of the classic: gravity, pipe generation, collision detection, score tracking and a restart loop, with no framework and no build step.',
  engineeringHighlights: [
    'A single requestAnimationFrame loop drives update and draw, so timing stays consistent.',
    'Collision is checked against pipe rectangles and the floor, with a clean game-over state.',
    'Zero dependencies: the whole game is three files served statically.',
  ],
  metrics: [
    { label: 'Dependencies', value: '0' },
    { label: 'Stack', value: 'HTML · CSS · JS' },
    { label: 'Screens', value: 'Desktop + mobile' },
  ],
  techStack: ['JavaScript', 'HTML', 'CSS'],
  repoUrl: 'https://github.com/Luffy777-max/Flappy-Bird',
  liveUrl: 'https://flappy-bird-three-kappa.vercel.app',
  accentColor: '#34d399',
  monitorCodeLines: [
    '// flappy-bird :: loop.js',
    'requestAnimationFrame -> update -> draw',
    '[bird] gravity + flap impulse',
    '[pipes] spawn, move, recycle',
    '[hit] collision -> game over -> restart',
  ],
  architecture: {
    summary:
      'A classic game loop: input, update, collide, draw, with the state held in one object.',
    nodes: [
      {
        id: 'input',
        label: 'Input',
        sublabel: 'Click, tap, space',
        role: 'client',
        x: 16,
        y: 48,
        details: 'A flap is one event; it sets an upward impulse on the bird.',
        metrics: 'Event driven',
      },
      {
        id: 'loop',
        label: 'Game loop',
        sublabel: 'Update & draw',
        role: 'service',
        x: 50,
        y: 48,
        details: 'Applies gravity, moves pipes, checks collisions and keeps the score.',
        metrics: '60 fps target',
      },
      {
        id: 'render',
        label: 'Canvas',
        sublabel: 'Draw + restart',
        role: 'worker',
        x: 84,
        y: 48,
        details: 'Clears and redraws every frame, and shows the restart screen on game over.',
        metrics: 'No framework',
      },
    ],
    edges: [
      { from: 'input', to: 'loop', protocol: 'Flap' },
      { from: 'loop', to: 'render', protocol: 'State' },
    ],
  },
};

const CURRENCY_CONVERTER: ProjectItem = {
  id: 'currency',
  index: '04',
  shortTitle: 'Currency',
  title: 'Currency Converter — a first React app',
  subtitle: 'Two inputs, one converted value',
  category: 'Frontend',
  status: 'Learning build',
  summary:
    'A small React app built while learning components and state. Kept on the profile as a marker of where the React work started.',
  engineeringHighlights: [
    'One state value drives both inputs, so the two amounts can never disagree.',
    'The conversion is recalculated on change rather than on submit.',
    'Small and readable on purpose: it is a learning project, not a product.',
  ],
  metrics: [
    { label: 'Repositories', value: '1' },
    { label: 'Stack', value: 'React' },
    { label: 'Backends', value: '0' },
  ],
  techStack: ['React', 'JavaScript'],
  repoUrl: 'https://github.com/Luffy777-max/06currencyConvertor',
  accentColor: '#fbbf24',
  monitorCodeLines: [
    '// currency-converter :: App.jsx',
    'const [amount, setAmount] = useState(0)',
    '[state] One value drives both inputs',
    '[render] Converted amount recalculated',
  ],
  architecture: {
    summary: 'A single component tree with one piece of state lifted to the top.',
    nodes: [
      {
        id: 'inputs',
        label: 'Two inputs',
        sublabel: 'Amount & rate',
        role: 'client',
        x: 18,
        y: 48,
        details: 'Controlled inputs that report every change to the parent.',
        metrics: 'Controlled',
      },
      {
        id: 'state',
        label: 'App state',
        sublabel: 'useState',
        role: 'service',
        x: 50,
        y: 48,
        details: 'Holds the amount and the rate, and derives the converted value.',
        metrics: 'Single source',
      },
      {
        id: 'output',
        label: 'Result',
        sublabel: 'Derived value',
        role: 'worker',
        x: 82,
        y: 48,
        details: 'Rendered from state, so it can never drift from the inputs.',
        metrics: 'No submit',
      },
    ],
    edges: [
      { from: 'inputs', to: 'state', protocol: 'onChange' },
      { from: 'state', to: 'output', protocol: 'Derive' },
    ],
  },
};

/**
 * Projects the site renders: the floating 3D tiles, the monitor texture, the
 * work chapter, the topology modal and the resume snapshot all read this array.
 * Keep it at four entries or fewer so the tile row stays readable; when a
 * project is superseded, move it to ARCHIVED_PROJECTS and add the new one here.
 */
export const PROJECTS_DATA: ProjectItem[] = [RANK_PILOT, FLAPPY_BIRD];

/** Still in the repo for reference, never rendered. */
export const ARCHIVED_PROJECTS: ProjectItem[] = [STATE_SUITE, CURRENCY_CONVERTER];

export const CP_PROFILES: CPProfile[] = [
  {
    id: 'codeforces',
    platform: 'Codeforces',
    handle: 'Luffy_x',
    url: 'https://codeforces.com/profile/Luffy_x',
    stat: '1247 • peak 1293',
    rank: 'Pupil',
    focus: 'Graphs, greedy, binary search',
    accent: '#a5b4fc',
  },
  {
    id: 'leetcode',
    platform: 'LeetCode',
    handle: 'Lokesh_777',
    url: 'https://leetcode.com/u/lokesh_777/',
    stat: '850 solved • 128 hard',
    rank: 'Daily practice',
    focus: 'Dynamic programming, trees, heaps',
    accent: '#fbbf24',
  },
  {
    id: 'codechef',
    platform: 'CodeChef',
    handle: 'colony_goal_23',
    url: 'https://www.codechef.com/users/colony_goal_23',
    stat: '1640 • peak 1762',
    rank: '3★',
    focus: 'Bitmasks, prefix sums, speed',
    accent: '#38bdf8',
  },
];

/** Display names for the skill levels, shared by the keycap deck and the resume snapshot. */
export const SKILL_LEVEL_LABEL: Record<SkillLevel, string> = {
  core: 'Core',
  familiar: 'Familiar',
  exploring: 'Exploring',
};
