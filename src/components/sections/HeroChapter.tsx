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
      className="min-h-screen w-full flex items-end lg:items-center px-4 sm:px-8 lg:px-14 pt-24 pb-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="pointer-events-auto max-w-md rounded-3xl studio-card p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-sky-300">
            <span>01 // STUDIO</span>
            <span className="text-slate-600">•</span>
            <span>{PROFILE_DATA.institution}</span>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.06]">
            Software Engineer.
            <span className="block text-studio-gradient">
              Systems &amp; Algorithms.
            </span>
          </h1>

          <p className="mt-4 text-sm text-slate-300/95 leading-relaxed">
            I&apos;m <strong className="text-white">{PROFILE_DATA.name}</strong> —{' '}
            {PROFILE_DATA.shortBio}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateChapter('projects')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer"
            >
              <span>Explore Work</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateChapter('stack')}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white transition-colors cursor-pointer"
            >
              <Keyboard className="h-3.5 w-3.5 text-sky-300" />
              <span>3D Keycaps</span>
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <a
                href={PROFILE_DATA.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors inline-flex items-center gap-1"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </a>
              <a
                href={PROFILE_DATA.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors inline-flex items-center gap-1"
              >
                <Linkedin className="h-3.5 w-3.5 text-sky-300" /> LinkedIn
              </a>
              <a
                href={PROFILE_DATA.links.codeforces}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                CF ↗
              </a>
            </div>
            <span className="font-mono text-[10px] text-slate-500 hidden sm:inline">
              Click 3D objects →
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
