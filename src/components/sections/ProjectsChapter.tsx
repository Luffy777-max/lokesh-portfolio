import React from 'react';
import { ArrowUpRight, Github, Network } from 'lucide-react';
import { PROJECTS_DATA } from '../../config/portfolioData';
import { ProjectItem } from '../../types/portfolio';

interface ProjectsChapterProps {
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenArchitecture: (project: ProjectItem) => void;
}

export const ProjectsChapter: React.FC<ProjectsChapterProps> = ({
  selectedProject,
  onSelectProject,
  onOpenArchitecture,
}) => {
  return (
    <section
      id="chapter-projects"
      data-chapter="projects"
      className="min-h-screen w-full flex items-end lg:items-center px-4 sm:px-8 lg:px-14 xl:pr-44 py-20"
    >
      <div className="mx-auto w-full max-w-7xl flex justify-start lg:justify-end">
        <div className="pointer-events-auto max-w-md w-full rounded-3xl studio-card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-300">
              03 // SELECTED SYSTEMS
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              ● {selectedProject.status}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-4 gap-1.5">
            {PROJECTS_DATA.map((p) => {
              const active = p.id === selectedProject.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectProject(p)}
                  className={`rounded-xl px-2 py-1.5 font-mono text-[11px] transition-all cursor-pointer truncate ${
                    active
                      ? 'bg-white text-slate-950 font-bold'
                      : 'border border-white/8 bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {p.index} {p.shortTitle.split(' ')[0]}
                </button>
              );
            })}
          </div>

          <h2 className="mt-5 font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {selectedProject.title}
          </h2>

          <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {selectedProject.summary}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {selectedProject.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2"
              >
                <div className="font-mono text-[10px] text-slate-500">{m.label}</div>
                <div className="font-mono text-xs font-semibold text-white mt-0.5">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {selectedProject.techStack.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors"
                >
                  <span>{selectedProject.liveLabel ?? 'Live App'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:border-white/30 transition-colors"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Source</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => onOpenArchitecture(selectedProject)}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-2 font-mono text-[11px] font-medium text-sky-200 hover:bg-sky-400/20 transition-colors cursor-pointer"
            >
              <Network className="h-3.5 w-3.5" />
              <span>Topology</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
