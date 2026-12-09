import React from 'react';
import { Command, FileText, Orbit, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS, PROFILE_DATA } from '../../config/portfolioData';
import { ChapterId } from '../../types/portfolio';

interface StudioHeaderProps {
  activeChapter: ChapterId;
  onNavigateChapter: (chapter: ChapterId) => void;
  freeOrbit: boolean;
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
  onToggleFreeOrbit,
  soundEnabled,
  onToggleSound,
  onOpenResume,
  onOpenCommand,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-8 pt-4 pointer-events-none no-print">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigateChapter('hero')}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full studio-pill px-3.5 py-2 hover:border-white/20 transition-colors cursor-pointer"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
          <span className="font-display text-sm font-semibold text-white tracking-tight whitespace-nowrap">
            {PROFILE_DATA.name}
          </span>
          <span className="hidden md:inline font-mono text-[11px] text-slate-400 whitespace-nowrap">
            SDE • {PROFILE_DATA.institution}
          </span>
        </button>

        <nav
          aria-label="Chapters"
          className="hidden lg:flex items-center gap-1 rounded-full studio-pill p-1 pointer-events-auto"
        >
          {CHAPTERS.map((ch) => {
            const active = activeChapter === ch.id && !freeOrbit;
            return (
              <button
                key={ch.id}
                type="button"
                aria-current={active ? 'location' : undefined}
                onClick={() => onNavigateChapter(ch.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="font-mono text-[10px] opacity-60 mr-1">{ch.index}</span>
                {ch.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute keycap sound' : 'Enable keycap sound'}
            title={soundEnabled ? 'Mute 3D Keycap Sound' : 'Enable 3D Keycap Sound'}
            className="flex h-9 w-9 items-center justify-center rounded-full studio-pill text-slate-300 hover:text-white hover:border-white/20 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFreeOrbit}
            aria-pressed={freeOrbit}
            aria-label={freeOrbit ? 'Exit free camera' : 'Enter free camera'}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
              freeOrbit
                ? 'bg-sky-300 text-slate-950 font-semibold shadow-[0_0_24px_rgba(125,211,252,0.45)]'
                : 'studio-pill text-slate-200 hover:border-white/25 hover:text-white'
            }`}
          >
            <Orbit className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {freeOrbit ? 'Exit Free Cam' : 'Free Cam'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open the command palette"
            className="hidden sm:inline-flex items-center gap-1 rounded-full studio-pill px-3 py-2 font-mono text-[11px] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
          >
            <Command className="h-3 w-3 text-sky-300" />
            <span>K</span>
          </button>
        </div>
      </div>

      {/* Phones get no chapter rail or hotspot pins, so the chapters live here. */}
      <nav
        aria-label="Chapters"
        className="mx-auto mt-2 flex max-w-7xl lg:hidden items-center gap-1 overflow-x-auto rounded-full studio-pill p-1 pointer-events-auto"
      >
        {CHAPTERS.map((ch) => {
          const active = activeChapter === ch.id && !freeOrbit;
          return (
            <button
              key={ch.id}
              type="button"
              aria-current={active ? 'location' : undefined}
              onClick={() => onNavigateChapter(ch.id)}
              className={`shrink-0 rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-white text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="hidden sm:inline font-mono text-[10px] opacity-60 mr-1">
                {ch.index}
              </span>
              {ch.label}
            </button>
          );
        })}
      </nav>

      {freeOrbit && (
        <div className="mt-3 flex justify-center pointer-events-auto">
          <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full studio-pill px-4 py-1.5 font-mono text-xs text-sky-200 border border-sky-400/30">
            <span>Drag to Orbit 3D Studio • Scroll to Zoom • Click 3D Keys &amp; Monitors</span>
            <button
              type="button"
              onClick={onToggleFreeOrbit}
              className="text-white underline hover:text-sky-300 cursor-pointer"
            >
              Reset View
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
