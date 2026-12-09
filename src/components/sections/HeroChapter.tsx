import React from 'react';
import { ArrowRight, Github, Keyboard, Linkedin } from 'lucide-react';
import { PROFILE_DATA } from '../../config/portfolioData';
import { ChapterId } from '../../types/portfolio';

interface HeroChapterProps {
  onNavigateChapter: (chapter: ChapterId) => void;
}

export const HeroChapter: React.FC<HeroChapterProps> = ({ onNavigateChapter }) => {
  return (
    <section
      id="chapter-hero"
      data-chapter="hero"
      className="studio-chapter px-4 sm:px-8 lg:px-14"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="studio-chapter-card pointer-events-auto max-w-md rounded-3xl studio-card p-4 sm:p-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-sky-300">
            <span>01 // STUDIO</span>
            <span className="text-slate-600">•</span>
            <span>{PROFILE_DATA.institution}</span>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.06]">
            {PROFILE_DATA.name}.
            <span className="block text-studio-gradient">
              Full-Stack &amp; Algorithms.
            </span>
          </h1>

          <p className="mt-4 text-sm text-slate-300/95 leading-relaxed">
            {PROFILE_DATA.shortBio}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6">
            <button
              type="button"
              onClick={() => onNavigateChapter('projects')}
              className="studio-touch-target inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer sm:px-5"
            >
              <span>Explore Work</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateChapter('stack')}
              className="studio-touch-target inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white transition-colors cursor-pointer"
            >
              <Keyboard aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
              <span>3D Keycaps</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 border-t border-white/8 pt-1 text-xs text-slate-400 sm:mt-6 sm:pt-2">
            <div className="flex flex-wrap items-center gap-x-3">
              <a
                href={PROFILE_DATA.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-touch-target inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <Github aria-hidden="true" className="h-3.5 w-3.5" /> GitHub
              </a>
              <a
                href={PROFILE_DATA.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-touch-target inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <Linkedin aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" /> LinkedIn
              </a>
              <a
                href={PROFILE_DATA.links.codeforces}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-touch-target inline-flex items-center hover:text-white transition-colors"
              >
                Codeforces ↗
              </a>
            </div>
            <span className="studio-scene-hint hidden font-mono text-[10px] text-slate-400 lg:inline">
              Click 3D objects →
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
