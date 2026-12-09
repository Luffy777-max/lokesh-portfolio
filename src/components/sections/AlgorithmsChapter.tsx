import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { CP_PROFILES, CP_VERIFICATION_NOTE, PROFILE_DATA } from '../../config/portfolioData';
import { GRAPH_3D_NODES } from '../three/dijkstraGraph3D';

interface AlgorithmsChapterProps {
  algoStats: { targetNode: number; distance: number; hops: number; pathOrder: number[] };
  onChooseTarget: (targetNode: number) => void;
  onTrigger3DAlgo: () => void;
}

export const AlgorithmsChapter: React.FC<AlgorithmsChapterProps> = ({
  algoStats,
  onChooseTarget,
  onTrigger3DAlgo,
}) => {
  const reachable = Number.isFinite(algoStats.distance);

  return (
    <section
      id="chapter-algorithms"
      data-chapter="algorithms"
      className="studio-chapter px-4 sm:px-8 lg:px-14"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="studio-chapter-card pointer-events-auto max-w-md rounded-3xl studio-card p-4 sm:p-8">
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

          <div className="mt-4 space-y-2">
            {CP_PROFILES.map((cp) => (
              <a
                key={cp.id}
                href={cp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-touch-target group flex flex-wrap items-start justify-between gap-x-3 gap-y-1 rounded-2xl border border-white/8 bg-white/[0.025] px-3 py-2.5 hover:border-white/25 transition-colors sm:px-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: cp.accent }}
                    />
                    <span className="font-display text-sm font-semibold text-white">
                      {cp.platform}
                    </span>
                    <span className="min-w-0 wrap-anywhere font-mono text-xs text-slate-400">
                      @{cp.handle}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                    {cp.focus}
                  </div>
                </div>
                <span className="max-w-full font-mono text-xs text-sky-300 group-hover:translate-x-0.5 transition-transform sm:text-right">
                  <span className="flex items-center gap-1 sm:justify-end">
                    {cp.stat}
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  </span>
                  <span className="block text-[10px] text-slate-400">{cp.rank}</span>
                </span>
              </a>
            ))}
          </div>

          <div className="mt-4 border-t border-white/8 pt-3">
            <div role="status" className="font-mono text-[11px] text-slate-400">
              Dijkstra{' '}
              {reachable ? (
                <>
                  <span className="text-emerald-300">
                    {algoStats.pathOrder.map((node) => `v${node}`).join(' → ')}
                  </span>{' '}
                  • cost <strong className="text-white">{algoStats.distance}</strong> • {algoStats.hops} hops
                </>
              ) : (
                <span>No path from v0 to v{algoStats.targetNode} • cost ∞</span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-2 font-mono text-[11px] text-slate-300">
                Target
                <select
                  value={algoStats.targetNode}
                  onChange={(event) => onChooseTarget(Number(event.target.value))}
                  className="studio-touch-target rounded-xl border border-white/15 bg-slate-900 px-2 text-base text-white"
                >
                  {GRAPH_3D_NODES.slice(1).map((_, index) => (
                    <option key={index + 1} value={index + 1}>v{index + 1}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={onTrigger3DAlgo}
                className="studio-touch-target inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 font-mono text-[11px] text-sky-200 hover:bg-sky-400/20 transition-colors cursor-pointer"
              >
                <Sparkles aria-hidden="true" className="h-3 w-3" />
                <span>New target</span>
              </button>
            </div>
          </div>

          <p className="mt-3 font-mono text-[11px] text-slate-400">
            {CP_VERIFICATION_NOTE}
          </p>
        </div>
      </div>
    </section>
  );
};
