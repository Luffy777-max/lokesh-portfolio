import { useEffect, useRef } from 'react';
import { ChapterId } from '../types/portfolio';

/**
 * Drives the 3D camera chapter from the scroll position.
 *
 * An IntersectionObserver threshold is unreliable here: the chapters are
 * `min-h-screen` and can be taller than the viewport on a phone, so a ratio
 * threshold may never fire. Instead the section whose box is closest to the
 * viewport centre wins, measured on a rAF-throttled scroll listener.
 */
export function useActiveChapterObserver(
  onChapterChange: (chapter: ChapterId) => void
): void {
  const callbackRef = useRef(onChapterChange);

  useEffect(() => {
    callbackRef.current = onChapterChange;
  });

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('section[data-chapter]')
    );
    if (sections.length === 0) return;

    let rafId = 0;
    let last: ChapterId | null = null;

    const measure = () => {
      rafId = 0;
      const mid = window.innerHeight / 2;
      let best: ChapterId | null = null;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const distance =
          rect.top <= mid && rect.bottom >= mid
            ? 0
            : Math.min(Math.abs(rect.top - mid), Math.abs(rect.bottom - mid));
        if (distance < bestDistance) {
          bestDistance = distance;
          best = section.getAttribute('data-chapter') as ChapterId | null;
        }
      }

      if (best && best !== last) {
        last = best;
        callbackRef.current(best);
      }
    };

    const schedule = () => {
      if (rafId === 0) rafId = requestAnimationFrame(measure);
    };

    const resize = new ResizeObserver(schedule);
    sections.forEach((section) => resize.observe(section));
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
}
