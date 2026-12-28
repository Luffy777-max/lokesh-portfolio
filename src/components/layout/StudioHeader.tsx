import React from 'react';
import { Command, FileText, Orbit, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS, PROFILE_DATA } from '../../config/portfolioData';
import { ChapterId } from '../../types/portfolio';

interface StudioHeaderProps {
  activeChapter: ChapterId;
  onNavigateChapter: (chapter: ChapterId) => void;
  freeOrbit: boolean;
  sceneReady: boolean;
  onToggleFreeOrbit: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenResume: () => void;
  onOpenCommand: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  activeChapter,
  onNavigateChapter,
  freeOrbit,
  sceneReady,
  onToggleFreeOrbit,
  soundEnabled,
  onToggleSound,
  onOpenResume,
  onOpenCommand,
}) => {
  return (
    <header
      data-studio-header
      className="studio-header fixed top-0 inset-x-0 z-40 pointer-events-none no-print"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 xl:grid-cols-[auto_minmax(0,1fr)_auto]">
        <button
          type="button"
          onClick={() => onNavigateChapter('hero')}
          className="pointer-events-auto flex min-h-11 min-w-0 items-center justify-self-start gap-2 rounded-full studio-pill px-2.5 hover:border-white/20 transition-colors cursor-pointer sm:px-4"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]"
          />
          <span className="wrap-anywhere font-display text-sm font-semibold text-white leading-tight tracking-tight">
            {PROFILE_DATA.name}
          </span>
          <span className="hidden md:inline font-mono text-[11px] text-slate-400 whitespace-nowrap">
            SDE • {PROFILE_DATA.institution}
          </span>
        </button>

        <nav
          aria-label="Chapters"
          className="pointer-events-auto col-span-2 row-start-2 grid grid-cols-[repeat(3,minmax(0,1fr))_minmax(4.5rem,1.2fr)_minmax(0,1fr)] gap-0.5 rounded-2xl studio-pill p-0.5 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:flex xl:justify-self-center xl:gap-1 xl:rounded-full xl:p-1"
        >
          {CHAPTERS.map((ch) => {
            const active = activeChapter === ch.id && !freeOrbit;
            return (
              <button
                key={ch.id}
                type="button"
                aria-current={active ? 'location' : undefined}
                onClick={() => onNavigateChapter(ch.id)}
                className={`min-h-11 rounded-xl px-0.5 text-[11px] font-medium transition-colors cursor-pointer sm:text-xs xl:rounded-full xl:px-3 ${
                  active
                    ? 'bg-white text-slate-950 font-semibold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mr-1 hidden font-mono text-[10px] opacity-60 sm:inline"
                >
                  {ch.index}
                </span>
                {ch.label}
              </button>
            );
          })}
        </nav>

        <div className="pointer-events-auto col-start-2 row-start-1 flex items-center gap-1 sm:gap-2 xl:col-start-3">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label="Keycap sound"
            title={soundEnabled ? 'Mute 3D Keycap Sound' : 'Enable 3D Keycap Sound'}
            className="studio-tool rounded-full studio-pill text-slate-300 hover:text-white hover:border-white/20 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <VolumeX aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFreeOrbit}
            disabled={!sceneReady}
            aria-pressed={freeOrbit}
            aria-label="Free Cam"
            title={
              !sceneReady
                ? '3D camera not ready'
                : freeOrbit
                  ? 'Exit free camera'
                  : 'Enter free camera'
            }
            className={`studio-tool rounded-full text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 sm:px-3.5 ${
              freeOrbit
                ? 'bg-sky-300 text-slate-950 shadow-[0_0_24px_rgba(125,211,252,0.45)]'
                : 'studio-pill text-slate-200 enabled:hover:border-white/25 enabled:hover:text-white'
            }`}
          >
            <Orbit aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Free Cam</span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            aria-label="Open the resume snapshot"
            title="Resume snapshot"
            className="studio-tool rounded-full bg-white text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer sm:px-4"
          >
            <FileText aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Resume snapshot</span>
          </button>

          {PROFILE_DATA.resumePdfUrl && (
            <a
              href={PROFILE_DATA.resumePdfUrl}
              download
              aria-label="Download the resume as a PDF"
              title="Download resume PDF"
              className="studio-tool rounded-full studio-pill text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white transition-colors sm:px-3.5"
            >
              <FileText aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
              <span className="hidden sm:inline">PDF</span>
            </a>
          )}

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open the command palette"
            title="Command palette"
            className="studio-tool rounded-full studio-pill font-mono text-[11px] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer sm:px-3"
          >
            <Command aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
            <span aria-hidden="true" className="hidden sm:inline">
              K
            </span>
          </button>
        </div>
      </div>

      {freeOrbit && (
        <div className="mt-2 flex justify-center">
          <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-x-3 rounded-2xl studio-pill border border-sky-400/30 px-3 font-mono text-[11px] text-sky-200 sm:rounded-full sm:text-xs">
            <span className="py-1 text-center">
              Drag to orbit · Pinch or scroll to zoom · Select 3D keys and monitors
            </span>
            <button
              type="button"
              onClick={onToggleFreeOrbit}
              className="studio-touch-target inline-flex items-center text-white underline hover:text-sky-300 cursor-pointer"
            >
              Reset View
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
