import React from 'react';
import { KEYCAP_SKILLS, SKILL_LEVEL_LABEL } from '../../config/portfolioData';
import { KeycapSkill } from '../../types/portfolio';

interface StackChapterProps {
  selectedSkill: KeycapSkill;
  onSelectSkill: (skill: KeycapSkill) => void;
}

export const StackChapter: React.FC<StackChapterProps> = ({ selectedSkill, onSelectSkill }) => {
  return (
    <section
      id="chapter-stack"
      data-chapter="stack"
      className="studio-chapter px-4 sm:px-8 lg:px-14"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="studio-chapter-card pointer-events-auto max-w-sm rounded-3xl studio-card p-4 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-300">
              02 // 3D KEYCAP STACK
            </span>
            <span className="rounded-md border border-white/12 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
              Key [{selectedSkill.keyBind}]
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: selectedSkill.accent,
                boxShadow: `0 0 12px ${selectedSkill.accent}`,
              }}
            />
            <h2 className="font-display text-2xl font-bold text-white">{selectedSkill.name}</h2>
          </div>

          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <span>{selectedSkill.category}</span>
            <span className="text-slate-600">•</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                selectedSkill.level === 'core'
                  ? 'bg-emerald-400/10 text-emerald-300'
                  : selectedSkill.level === 'familiar'
                    ? 'bg-sky-400/10 text-sky-300'
                    : 'bg-amber-400/10 text-amber-300'
              }`}
            >
              {SKILL_LEVEL_LABEL[selectedSkill.level]}
            </span>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {selectedSkill.summary}
          </p>

          <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-sky-200/90">
            Where: {selectedSkill.proof}
          </div>

          <div className="mt-4 border-t border-white/8 pt-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
              <span>
                <span className="studio-scene-hint">CLICK 3D KEYS OR </span>TAP BELOW
              </span>
              <span>16 KEYS</span>
            </div>
            <div role="group" aria-label="Skill keycaps" className="grid grid-cols-4 gap-1.5">
              {KEYCAP_SKILLS.map((sk) => {
                const active = sk.id === selectedSkill.id;
                return (
                  <button
                    key={sk.id}
                    type="button"
                    aria-pressed={active}
                    // The visible keycap label must appear in the accessible
                    // name (WCAG 2.5.3), so voice control can say "click TS".
                    aria-label={`${sk.keyLabel} — ${sk.name} — ${SKILL_LEVEL_LABEL[sk.level]}`}
                    onClick={() => onSelectSkill(sk)}
                    className={`studio-touch-target rounded-lg py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-slate-950 font-bold shadow-sm'
                        : 'border border-white/8 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {sk.keyLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
