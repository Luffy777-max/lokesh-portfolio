import { useEffect } from 'react';
import { ChapterId } from '../types/portfolio';

/**
 * Observes full-viewport `<section data-chapter="...">` elements to drive
 * 3D camera chapter transitions during native smooth scrolling.
 */
export function useActiveChapterObserver(
  onChapterChange: (chapter: ChapterId) => void
): void {
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('section[data-chapter]')
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const ch = entry.target.getAttribute('data-chapter') as ChapterId | null;
            if (ch) {
              onChapterChange(ch);
            }
          }
        });
      },
      { threshold: 0.48 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [onChapterChange]);
}
