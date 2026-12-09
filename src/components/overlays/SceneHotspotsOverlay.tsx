import React from 'react';
import { ChapterId, HotspotScreenPos } from '../../types/portfolio';

interface SceneHotspotsOverlayProps {
  hotspots: HotspotScreenPos[];
  activeChapter: ChapterId;
  freeOrbit: boolean;
  onSelectHotspot: (chapter: ChapterId) => void;
}

export const SceneHotspotsOverlay: React.FC<SceneHotspotsOverlayProps> = ({
  hotspots,
  activeChapter,
  freeOrbit,
  onSelectHotspot,
}) => {
  const showAllPins = freeOrbit || activeChapter === 'hero' || activeChapter === 'contact';
  if (!showAllPins) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 hidden md:block overflow-hidden">
      {hotspots.map((hs) => {
        if (!hs.visible) return null;
        return (
          <button
            key={hs.id}
            type="button"
            onClick={() => onSelectHotspot(hs.id)}
            style={{
              transform: `translate3d(${hs.x.toFixed(1)}px, ${hs.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
            }}
            className="pointer-events-auto group absolute top-0 left-0 flex items-center gap-2 rounded-full studio-pill px-3 py-1.5 text-left hover:border-sky-300/60 hover:bg-slate-900/90 transition-colors cursor-pointer will-change-transform"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inset-0 rounded-full bg-sky-300 animate-hotspot" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-300" />
            </span>
            <span className="font-mono text-[11px] font-medium text-white group-hover:text-sky-200">
              {hs.label}
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {hs.sublabel} →
            </span>
          </button>
        );
      })}
    </div>
  );
};
