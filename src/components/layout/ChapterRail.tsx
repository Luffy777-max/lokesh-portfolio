import React from 'react';
import { CHAPTERS } from '../../config/portfolioData';
import { ChapterId } from '../../types/portfolio';

interface ChapterRailProps {
  activeChapter: ChapterId;
  onNavigateChapter: (chapter: ChapterId) => void;
}

export const ChapterRail: React.FC<ChapterRailProps> = ({
  activeChapter,
  onNavigateChapter,
}) => {
  return (
    <aside
      aria-label="3D Camera Chapters"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-end gap-1 pointer-events-auto no-print"
    >
      {CHAPTERS.map((ch) => {
        const active = activeChapter === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            aria-current={active ? 'location' : undefined}
            aria-label={`${ch.index} ${ch.station}`}
            onClick={() => onNavigateChapter(ch.id)}
            className="studio-touch-target group flex items-center justify-end gap-2.5 px-2 cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <span
              className={`font-mono text-[11px] transition-all duration-200 ${
                active
                  ? 'opacity-100 text-white font-medium translate-x-0'
                  : 'translate-x-1 opacity-0 text-slate-400 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
              }`}
            >
              {ch.index} • {ch.station}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'h-6 w-1.5 bg-sky-300 shadow-[0_0_12px_rgba(125,211,252,0.8)]'
                  : 'h-2 w-1.5 bg-white/25 group-hover:bg-white/60'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
};
