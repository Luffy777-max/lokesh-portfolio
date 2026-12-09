import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { CP_PROFILES, CP_VERIFICATION_NOTE, PROFILE_DATA } from '../../config/portfolioData';

interface AlgorithmsChapterProps {
  algoStats: { targetNode: number; distance: number; hops: number };
  onTrigger3DAlgo: () => void;
}

export const AlgorithmsChapter: React.FC<AlgorithmsChapterProps> = ({
  algoStats,
  onTrigger3DAlgo,
}) => {
  return (
    <section
      id="chapter-algorithms"
      data-chapter="algorithms"
      className="min-h-screen w-full flex items-end lg:items-center px-4 sm:px-8 lg:px-14 py-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="pointer-events-auto max-w-md rounded-3xl studio-card p-6 sm:p-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-300">
            04 // ALGORITHMS &amp; COMPETITIVE PROGRAMMING
          </div>

          <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            Clean Logic Under{' '}
            <span className="text-studio-gradient">Strict Time Limits.</span>
          </h2>

          <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            &ldquo;{PROFILE_DATA.quote}&rdquo; — Solving graph, dynamic programming, and
            constructive problems in C++20.
          </p>

          <div className="mt-5 space-y-2">
            {CP_PROFILES.map((cp) => (
              <a
                key={cp.id}
                href={cp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3 rounded-2xl border border-white/8 bg-white/[0.025] px-4 py-3 hover:border-white/25 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: cp.accent }}
                    />
                    <span className="font-display text-sm font-semibold text-white">
                      {cp.platform}
                    </span>
                    <span className="truncate font-mono text-xs text-slate-400">
                      @{cp.handle}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {cp.focus}
                  </div>
                </div>
                <span className="shrink-0 sm:text-right font-mono text-xs text-sky-300 group-hover:translate-x-0.5 transition-transform">
                  <span className="flex items-center gap-1 sm:justify-end">
                    {cp.stat}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="block text-[10px] text-slate-500">{cp.rank}</span>
                </span>
              </a>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-[11px] text-slate-400">
              Dijkstra{' '}
              <span className="text-emerald-300">v0 → v{algoStats.targetNode}</span> • cost{' '}
              <strong className="text-white">
                {Number.isFinite(algoStats.distance) ? algoStats.distance : '∞'}
              </strong>{' '}
              • {algoStats.hops} hops
            </div>
            <button
              type="button"
              onClick={onTrigger3DAlgo}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-1.5 font-mono text-[11px] text-sky-200 hover:bg-sky-400/20 transition-colors cursor-pointer"
            >
              <Sparkles className="h-3 w-3" />
              <span>New target</span>
            </button>
          </div>

          <p className="mt-3 font-mono text-[11px] text-slate-500">
            {CP_VERIFICATION_NOTE}
          </p>
        </div>
      </div>
    </section>
  );
};
