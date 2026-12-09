import React, { useEffect, useRef } from 'react';
import { SCENE_HOTSPOTS } from '../../config/sceneHotspots';
import { ChapterId } from '../../types/portfolio';
import { hotspotStore } from '../../utils/hotspotStore';

interface SceneHotspotsOverlayProps {
  activeChapter: ChapterId;
  freeOrbit: boolean;
  onSelectHotspot: (chapter: ChapterId) => void;
}

/**
 * 3D-to-2D projected pins. Positions arrive every frame from the canvas, so
 * they are applied imperatively instead of through React state.
 */
export const SceneHotspotsOverlay: React.FC<SceneHotspotsOverlayProps> = ({
  activeChapter,
  freeOrbit,
  onSelectHotspot,
}) => {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const showAllPins = freeOrbit || activeChapter === 'hero' || activeChapter === 'contact';

  useEffect(() => {
    return hotspotStore.subscribe((hotspots) => {
      for (let i = 0; i < hotspots.length; i++) {
        const el = buttonRefs.current[i];
        if (!el) continue;
        const hs = hotspots[i];
        if (!hs.visible) {
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          continue;
        }
        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${hs.x.toFixed(1)}px, ${hs.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    });
  }, []);

  if (!showAllPins) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 hidden lg:block overflow-hidden no-print">
      {SCENE_HOTSPOTS.map((hs, index) => (
        <button
          key={hs.id}
          ref={(el) => {
            buttonRefs.current[index] = el;
          }}
          type="button"
          onClick={() => onSelectHotspot(hs.id)}
          style={{ visibility: 'hidden', pointerEvents: 'none' }}
          className="pointer-events-auto group absolute top-0 left-0 flex items-center gap-2 rounded-full studio-pill px-3 py-1.5 text-left hover:border-sky-300/60 hover:bg-slate-900/90 transition-colors cursor-pointer will-change-transform"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inset-0 rounded-full bg-sky-300 animate-hotspot" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-300" />
          </span>
          <span className="font-mono text-[11px] font-medium text-white group-hover:text-sky-200">
            {hs.label}
          </span>
          <span className="font-mono text-[10px] text-slate-400">{hs.sublabel} →</span>
        </button>
      ))}
    </div>
  );
};
