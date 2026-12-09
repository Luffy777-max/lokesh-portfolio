import React, { useCallback, useEffect, useState } from 'react';
import {
  KEYCAP_SKILLS,
  PROFILE_DATA,
  PROJECTS_DATA,
} from './config/portfolioData';
import { useActiveChapterObserver } from './hooks/useActiveChapterObserver';
import {
  ChapterId,
  HotspotScreenPos,
  KeycapSkill,
  ProjectItem,
} from './types/portfolio';
import { StudioWorldCanvas } from './components/three/StudioWorldCanvas';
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

export const App: React.FC = () => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('hero');
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [selectedSkill, setSelectedSkill] = useState<KeycapSkill>(KEYCAP_SKILLS[0]);
  const [selectedProject, setSelectedProject] = useState<ProjectItem>(PROJECTS_DATA[0]);

  const [archModalProject, setArchModalProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const [algoTriggerCount, setAlgoTriggerCount] = useState(0);
  const [algoStats, setAlgoStats] = useState({
    targetNode: 9,
    distance: 6,
    hops: 4,
  });

  const [hotspots, setHotspots] = useState<HotspotScreenPos[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useActiveChapterObserver(setActiveChapter);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2300);
    return () => window.clearTimeout(id);
  }, [toast]);

  const navigateToChapter = useCallback((chapter: ChapterId) => {
    setFreeOrbit(false);
    setActiveChapter(chapter);
    const el = document.getElementById(`chapter-${chapter}`);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const toggleFreeOrbit = useCallback(() => {
    setFreeOrbit((prev) => !prev);
  }, []);

  const copyEmailGlobal = useCallback(async () => {
    await navigator.clipboard.writeText(PROFILE_DATA.email);
    setToast(`Copied ${PROFILE_DATA.email}`);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (
        e.key === 'Escape' &&
        freeOrbit &&
        !cmdOpen &&
        !resumeOpen &&
        !archModalProject
      ) {
        setFreeOrbit(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [freeOrbit, cmdOpen, resumeOpen, archModalProject]);

  return (
    <div className="relative min-h-screen bg-[#06070b] text-slate-100 selection:bg-sky-400/25 selection:text-sky-100">
      <StudioWorldCanvas
        activeChapter={activeChapter}
        freeOrbit={freeOrbit}
        soundEnabled={soundEnabled}
        selectedSkill={selectedSkill}
        onSelectSkill={setSelectedSkill}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        onNavigateChapter={navigateToChapter}
        algoTriggerCount={algoTriggerCount}
        onAlgoStatsUpdate={setAlgoStats}
        onHotspotsProject={setHotspots}
      />

      <div
        className="pointer-events-none fixed inset-0 z-[5]"
        style={{
          background:
            'radial-gradient(circle at 58% 48%, transparent 30%, rgba(6, 7, 11, 0.55) 100%)',
        }}
      />

      <StudioHeader
        activeChapter={activeChapter}
        onNavigateChapter={navigateToChapter}
        freeOrbit={freeOrbit}
        onToggleFreeOrbit={toggleFreeOrbit}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onOpenResume={() => setResumeOpen(true)}
        onOpenCommand={() => setCmdOpen(true)}
      />

      <SceneHotspotsOverlay
        hotspots={hotspots}
        activeChapter={activeChapter}
        freeOrbit={freeOrbit}
        onSelectHotspot={navigateToChapter}
      />

      {!freeOrbit && (
        <ChapterRail
          activeChapter={activeChapter}
          onNavigateChapter={navigateToChapter}
        />
      )}

      <main
        className={`relative z-10 pointer-events-none transition-opacity duration-300 ${
          freeOrbit ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
        }`}
      >
        <HeroChapter onNavigateChapter={navigateToChapter} />
        <StackChapter
          selectedSkill={selectedSkill}
          onSelectSkill={setSelectedSkill}
        />
        <ProjectsChapter
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
          onOpenArchitecture={setArchModalProject}
        />
        <AlgorithmsChapter
          algoStats={algoStats}
          onTrigger3DAlgo={() => setAlgoTriggerCount((c) => c + 1)}
        />
        <ContactChapter onOpenResume={() => setResumeOpen(true)} />
      </main>

      <ArchitectureModal
        project={archModalProject}
        onClose={() => setArchModalProject(null)}
      />

      <RecruiterBriefModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNavigateChapter={navigateToChapter}
        onToggleFreeOrbit={toggleFreeOrbit}
        onOpenResume={() => setResumeOpen(true)}
        onCopyEmail={copyEmailGlobal}
      />

      {!freeOrbit && (
        <div className="pointer-events-none fixed bottom-5 inset-x-0 z-20 hidden lg:flex justify-center">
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

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full studio-pill px-4 py-2 font-mono text-xs text-sky-200 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
