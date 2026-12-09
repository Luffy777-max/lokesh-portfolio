import React, { useState } from 'react';
import {
  Cpu,
  Database,
  Globe,
  Network,
  Server,
  ShieldCheck,
  Workflow,
  X,
} from 'lucide-react';
import { ArchNode, ProjectItem } from '../../types/portfolio';

interface ArchitectureModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

const ROLE_ICON: Record<ArchNode['role'], React.ReactNode> = {
  client: <Globe className="h-3.5 w-3.5 text-sky-300" />,
  gateway: <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />,
  service: <Cpu className="h-3.5 w-3.5 text-amber-300" />,
  worker: <Workflow className="h-3.5 w-3.5 text-emerald-300" />,
  database: <Database className="h-3.5 w-3.5 text-cyan-300" />,
  external: <Server className="h-3.5 w-3.5 text-rose-300" />,
};

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({
  project,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!project) return null;

  const activeNode =
    project.architecture.nodes.find((n) => n.id === selectedId) ||
    project.architecture.nodes[1] ||
    project.architecture.nodes[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-4xl rounded-3xl studio-modal p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300">
              <Network className="h-3.5 w-3.5" />
              <span>SYSTEM ARCHITECTURE TOPOLOGY</span>
            </div>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
              {project.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              {project.architecture.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-2xl border border-white/8 bg-[#05070d] overflow-x-auto">
            <div className="relative min-w-[540px] h-[300px] p-4">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {project.architecture.edges.map((edge, idx) => {
                  const fromNode = project.architecture.nodes.find((n) => n.id === edge.from);
                  const toNode = project.architecture.nodes.find((n) => n.id === edge.to);
                  if (!fromNode || !toNode) return null;
                  const hi =
                    activeNode.id === fromNode.id || activeNode.id === toNode.id;
                  return (
                    <g key={idx}>
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={hi ? '#7dd3fc' : 'rgba(148,163,184,0.2)'}
                        strokeWidth={hi ? '0.6' : '0.35'}
                      />
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={hi ? '#7dd3fc' : '#64748b'}
                        strokeWidth="0.5"
                        className="animate-packet"
                      />
                    </g>
                  );
                })}
              </svg>

              {project.architecture.nodes.map((node) => {
                const isSelected = activeNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-left transition-all cursor-pointer max-w-[160px] ${
                      isSelected
                        ? 'z-20 border border-sky-300 bg-slate-900 shadow-[0_0_24px_rgba(125,211,252,0.3)] scale-105'
                        : 'z-10 border border-white/12 bg-slate-900/90 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {ROLE_ICON[node.role]}
                      <span className="font-display text-xs font-semibold text-white">
                        {node.label}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400 truncate">
                      {node.sublabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-white/8 bg-white/[0.02] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-sky-300">
                  {ROLE_ICON[activeNode.role]}
                  {activeNode.role}
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  {activeNode.metrics}
                </span>
              </div>
              <h4 className="mt-3 font-display text-lg font-bold text-white">
                {activeNode.label}
              </h4>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeNode.details}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-white/8 space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Engineering Guarantees
              </div>
              {project.engineeringHighlights.slice(0, 2).map((hl, i) => (
                <p key={i} className="text-[11px] text-slate-400 leading-relaxed">
                  • {hl}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
