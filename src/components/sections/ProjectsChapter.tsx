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
      className="studio-chapter px-4 sm:px-8 lg:px-14 xl:pr-44"
    >
      <div className="mx-auto flex w-full max-w-7xl lg:justify-end">
        <div className="studio-chapter-card pointer-events-auto max-w-md rounded-3xl studio-card p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-300">
              03 // SELECTED SYSTEMS
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              ● {selectedProject.status}
            </span>
          </div>

          <div
            role="group"
            aria-label="Select a project"
            className={`mt-3.5 grid gap-1.5 ${
              PROJECTS_DATA.length > 2 ? 'grid-cols-2 min-[400px]:grid-cols-4' : 'grid-cols-2'
            }`}
          >
            {PROJECTS_DATA.map((p) => {
              const active = p.id === selectedProject.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectProject(p)}
                  className={`studio-touch-target rounded-xl px-1 py-1.5 font-mono text-[11px] leading-tight transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 font-bold'
                      : 'border border-white/8 bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {p.shortTitle}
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

          <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2">
            {selectedProject.metrics.map((m) => (
              <div
                key={m.label}
                className="min-w-0 wrap-anywhere rounded-xl border border-white/8 bg-white/[0.02] px-2 py-2 sm:px-3"
              >
                <div className="font-mono text-[10px] text-slate-400">{m.label}</div>
                <div className="font-mono text-xs font-semibold text-white mt-0.5">{m.value}</div>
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3 sm:mt-6 sm:pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${selectedProject.shortTitle} live app`}
                  className="studio-touch-target inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors sm:px-4"
                >
                  <span>Live App</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${selectedProject.shortTitle} source code`}
                className="studio-touch-target inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:border-white/30 transition-colors"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Source</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => onOpenArchitecture(selectedProject)}
              className="studio-touch-target inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-2 font-mono text-[11px] font-medium text-sky-200 hover:bg-sky-400/20 transition-colors cursor-pointer"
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
