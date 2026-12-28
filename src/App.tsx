import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { KEYCAP_SKILLS, PROFILE_DATA, PROJECTS_DATA } from './config/portfolioData';
import { useActiveChapterObserver } from './hooks/useActiveChapterObserver';
import { ChapterId, KeycapSkill, ProjectItem } from './types/portfolio';
import {
  DEFAULT_TARGET_NODE,
  GRAPH_3D_NODES,
  solveShortestPath3D,
} from './components/three/dijkstraGraph3D';
import { CanvasErrorBoundary } from './components/layout/CanvasErrorBoundary';
import { StudioHeader } from './components/layout/StudioHeader';
import { ChapterRail } from './components/layout/ChapterRail';
import { SceneHotspotsOverlay } from './components/overlays/SceneHotspotsOverlay';
import { HeroChapter } from './components/sections/HeroChapter';
import { StackChapter } from './components/sections/StackChapter';
import { ProjectsChapter } from './components/sections/ProjectsChapter';
import { AlgorithmsChapter } from './components/sections/AlgorithmsChapter';
import { ContactChapter } from './components/sections/ContactChapter';
import { ArchitectureModal } from './components/modals/ArchitectureModal';
import { RecruiterBriefModal } from './components/modals/RecruiterBriefModal';
import { CommandPalette } from './components/modals/CommandPalette';
import { copyToClipboard } from './utils/clipboard';

const SOUND_STORAGE_KEY = 'studio:sound-enabled';

/** The card must show the same path the 3D lattice is animating on first paint. */
const initialAlgo = solveShortestPath3D(DEFAULT_TARGET_NODE);

// three.js is ~500 KB, so the studio streams in after the readable chapters.
const StudioWorldCanvas = lazy(() =>
  import('./components/three/StudioWorldCanvas').then((m) => ({
    default: m.StudioWorldCanvas,
  })),
);

function readSoundPreference(): boolean {
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export const App: React.FC = () => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('hero');
  const [freeOrbit, setFreeOrbit] = useState(false);
  // Sound is opt-in: an unexpected click on arrival is a recruiter repellent.
  const [soundEnabled, setSoundEnabled] = useState<boolean>(readSoundPreference);

  const [selectedSkill, setSelectedSkill] = useState<KeycapSkill>(KEYCAP_SKILLS[0]);
  /**
   * Bumped on every keycap press, including a re-press of the selected skill:
   * the 3D deck replays the bounce and the switch sound off this counter.
   */
  const [skillPressToken, setSkillPressToken] = useState(0);
  const selectSkill = useCallback((skill: KeycapSkill) => {
    setSelectedSkill(skill);
    setSkillPressToken((token) => token + 1);
  }, []);
  const [selectedProject, setSelectedProject] = useState<ProjectItem>(PROJECTS_DATA[0]);

  const [archModalProject, setArchModalProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const [algoStats, setAlgoStats] = useState(initialAlgo);
  const chooseTarget = useCallback((targetNode: number) => {
    setAlgoStats(solveShortestPath3D(targetNode));
  }, []);
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const sceneReady = sceneStatus === 'ready';
  const onSceneReady = useCallback((ready: boolean) => {
    setSceneStatus(ready ? 'ready' : 'unavailable');
    if (!ready) setFreeOrbit(false);
  }, []);
  const onSceneUnavailable = useCallback(() => onSceneReady(false), [onSceneReady]);

  const [toast, setToast] = useState<string | null>(null);

  const modalOpen = cmdOpen || resumeOpen || archModalProject !== null;

  useActiveChapterObserver(setActiveChapter);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2300);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Keep the page behind a modal from scrolling away underneath it.
  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [modalOpen]);

  const navigateToChapter = useCallback((chapter: ChapterId) => {
    setFreeOrbit(false);
    setActiveChapter(chapter);
    const el = document.getElementById(`chapter-${chapter}`);
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, []);

  const toggleFreeOrbit = useCallback(() => {
    if (sceneReady) setFreeOrbit((prev) => !prev);
  }, [sceneReady]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        /* private mode: the preference just will not persist */
      }
      return next;
    });
  }, []);

  const copyEmailGlobal = useCallback(async () => {
    const ok = await copyToClipboard(PROFILE_DATA.email);
    setToast(ok ? `Copied ${PROFILE_DATA.email}` : `Could not copy. Email: ${PROFILE_DATA.email}`);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (modalOpen && !cmdOpen) return;
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape' && freeOrbit && !modalOpen) {
        setFreeOrbit(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cmdOpen, freeOrbit, modalOpen]);

  return (
    <div
      className="relative min-h-screen bg-[#06070b] text-slate-100 selection:bg-sky-400/25 selection:text-sky-100"
      data-scene={sceneStatus}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-slate-950 focus:shadow-lg no-print"
      >
        Skip to content
      </a>

      <CanvasErrorBoundary onUnavailable={onSceneUnavailable}>
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="fixed inset-0 z-0 no-print"
              style={{
                background:
                  'radial-gradient(circle at 62% 45%, #0d1b2e 0%, #06070b 62%, #05060a 100%)',
              }}
            />
          }
        >
          <StudioWorldCanvas
            activeChapter={activeChapter}
            freeOrbit={freeOrbit}
            soundEnabled={soundEnabled}
            hotkeysEnabled={!modalOpen}
            suspended={modalOpen}
            selectedSkill={selectedSkill}
            skillPressToken={skillPressToken}
            onSelectSkill={selectSkill}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProject}
            onNavigateChapter={navigateToChapter}
            route={algoStats}
            onChooseTarget={chooseTarget}
            onSceneReady={onSceneReady}
          />
        </Suspense>
      </CanvasErrorBoundary>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] no-print"
        style={{
          background:
            'radial-gradient(circle at 58% 48%, transparent 30%, rgba(6, 7, 11, 0.55) 100%)',
        }}
      />

      <StudioHeader
        activeChapter={activeChapter}
        onNavigateChapter={navigateToChapter}
        freeOrbit={freeOrbit}
        sceneReady={sceneReady}
        onToggleFreeOrbit={toggleFreeOrbit}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenResume={() => setResumeOpen(true)}
        onOpenCommand={() => setCmdOpen(true)}
      />

      {sceneReady && (
        <SceneHotspotsOverlay
          activeChapter={activeChapter}
          freeOrbit={freeOrbit}
          onSelectHotspot={navigateToChapter}
        />
      )}

      {!freeOrbit && (
        <ChapterRail activeChapter={activeChapter} onNavigateChapter={navigateToChapter} />
      )}

      <main
        id="main-content"
        tabIndex={-1}
        inert={freeOrbit}
        className={`relative z-10 pointer-events-none transition-opacity duration-300 focus:outline-none ${
          freeOrbit ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
        } ${resumeOpen ? 'no-print' : ''}`}
      >
        <HeroChapter onNavigateChapter={navigateToChapter} />
        <StackChapter selectedSkill={selectedSkill} onSelectSkill={selectSkill} />
        <ProjectsChapter
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
          onOpenArchitecture={setArchModalProject}
        />
        <AlgorithmsChapter
          algoStats={algoStats}
          onChooseTarget={chooseTarget}
          onTrigger3DAlgo={() =>
            chooseTarget((algoStats.targetNode % (GRAPH_3D_NODES.length - 1)) + 1)
          }
        />
        <ContactChapter
          onOpenResume={() => setResumeOpen(true)}
          onOpenCommand={() => setCmdOpen(true)}
        />
      </main>

      {/* Mounted only while open, so every dialog starts from clean state. */}
      {archModalProject && (
        <ArchitectureModal
          key={archModalProject.id}
          project={archModalProject}
          onClose={() => setArchModalProject(null)}
        />
      )}

      {resumeOpen && <RecruiterBriefModal onClose={() => setResumeOpen(false)} />}

      {cmdOpen && (
        <CommandPalette
          onClose={() => setCmdOpen(false)}
          onNavigateChapter={navigateToChapter}
          sceneReady={sceneReady}
          onToggleFreeOrbit={toggleFreeOrbit}
          onOpenResume={() => setResumeOpen(true)}
          onCopyEmail={copyEmailGlobal}
        />
      )}

      {sceneReady && !freeOrbit && (
        <div className="pointer-events-none fixed bottom-5 inset-x-0 z-20 hidden lg:flex justify-center no-print">
          <div className="rounded-full studio-pill px-4 py-1.5 font-mono text-[11px] text-slate-400">
            {activeChapter === 'hero' &&
              'Scroll through 5 camera chapters — or click any 3D hotspot on the desk'}
            {activeChapter === 'stack' &&
              'Click the 3D mechanical keycaps directly — or press keys 1–4, Q–R, A–F, Z–V'}
            {activeChapter === 'projects' &&
              'Click the 3D tiles above the ultrawide monitor to switch live systems'}
            {activeChapter === 'algorithms' &&
              'Click any glowing 3D graph vertex sphere to compute a live Dijkstra path'}
            {activeChapter === 'contact' &&
              'Press ⌘K / Ctrl+K anytime for instant navigation & resume actions'}
          </div>
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 right-4 left-4 z-50 text-center sm:left-auto no-print"
      >
        {toast && (
          <div className="rounded-full studio-pill px-4 py-2 font-mono text-xs text-sky-200 shadow-xl">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
