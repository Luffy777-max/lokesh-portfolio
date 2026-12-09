import React, { useEffect, useRef, useState } from 'react';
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
import { useDialog } from '../../hooks/useDialog';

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

/** Keeps node labels inside the diagram box on narrow screens. */
const clampPercent = (value: number) => Math.min(87, Math.max(12, value));

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({
  project,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useDialog({
    open: project !== null,
    onClose,
    initialFocusRef: closeRef,
  });

  // A node selected in the previous project must not leak into the next one.
  useEffect(() => {
    setSelectedId(null);
  }, [project?.id]);

  if (!project) return null;

  const nodes = project.architecture.nodes;
  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[1] ?? nodes[0];
  if (!activeNode) return null;

  const connections = project.architecture.edges.filter(
    (edge) => edge.from === activeNode.id || edge.to === activeNode.id
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6 overflow-y-auto overscroll-contain no-print"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="architecture-title"
        tabIndex={-1}
        className="relative my-auto w-full max-w-5xl rounded-3xl studio-modal p-4 sm:p-8 focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300">
              <Network className="h-3.5 w-3.5" />
              <span>SYSTEM ARCHITECTURE TOPOLOGY</span>
            </div>
            <h3
              id="architecture-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-white"
            >
              {project.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              {project.architecture.summary}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the architecture topology"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="min-w-0 overflow-x-auto rounded-2xl border border-white/8 bg-[#05070d] lg:col-span-8">
            <div
              role="group"
              aria-label="Architecture nodes"
              className="relative grid grid-cols-2 gap-2 p-2 md:block md:h-[320px] md:min-w-[600px] md:p-4"
            >
              <svg
                className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {project.architecture.edges.map((edge, idx) => {
                  const fromNode = nodes.find((n) => n.id === edge.from);
                  const toNode = nodes.find((n) => n.id === edge.to);
                  if (!fromNode || !toNode) return null;
                  const hi =
                    activeNode.id === fromNode.id || activeNode.id === toNode.id;
                  return (
                    <g key={`${edge.from}-${edge.to}-${idx}`}>
                      <line
                        x1={clampPercent(fromNode.x)}
                        y1={clampPercent(fromNode.y)}
                        x2={clampPercent(toNode.x)}
                        y2={clampPercent(toNode.y)}
                        stroke={hi ? '#7dd3fc' : 'rgba(148,163,184,0.25)'}
                        strokeWidth={hi ? 2 : 1.2}
                        vectorEffect="non-scaling-stroke"
                      />
                      <line
                        x1={clampPercent(fromNode.x)}
                        y1={clampPercent(fromNode.y)}
                        x2={clampPercent(toNode.x)}
                        y2={clampPercent(toNode.y)}
                        stroke={hi ? '#7dd3fc' : '#64748b'}
                        strokeWidth={2}
                        vectorEffect="non-scaling-stroke"
                        className="animate-packet"
                      />
                    </g>
                  );
                })}
              </svg>

              {nodes.map((node) => {
                const isSelected = activeNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-controls="architecture-node-details"
                    onClick={() => setSelectedId(node.id)}
                    style={{
                      '--node-x': `${clampPercent(node.x)}%`,
                      '--node-y': `${clampPercent(node.y)}%`,
                    } as React.CSSProperties}
                    className={`min-h-11 min-w-0 rounded-xl px-2 py-2 text-left transition-colors cursor-pointer md:absolute md:left-[var(--node-x)] md:top-[var(--node-y)] md:w-[140px] md:-translate-x-1/2 md:-translate-y-1/2 md:px-3 ${
                      isSelected
                        ? 'z-20 border border-sky-300 bg-slate-900 shadow-[0_0_24px_rgba(125,211,252,0.3)] md:scale-105'
                        : 'z-10 border border-white/12 bg-slate-900/90 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {ROLE_ICON[node.role]}
                      <span className="font-display text-xs font-semibold text-white [overflow-wrap:anywhere]">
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
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-sky-300">
                  {ROLE_ICON[activeNode.role]}
                  {activeNode.role}
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  {activeNode.metrics}
                </span>
              </div>
              <div id="architecture-node-details" aria-live="polite" aria-atomic="true">
                <h4 className="mt-3 font-display text-lg font-bold text-white">
                  {activeNode.label}
                </h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeNode.details}
                </p>
                {connections.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Connections
                    </h5>
                    <ul className="mt-1 space-y-1 text-[11px] text-slate-300">
                      {connections.map((edge) => {
                        const incoming = edge.to === activeNode.id;
                        const other = nodes.find((node) => node.id === (incoming ? edge.from : edge.to));
                        if (!other) return null;
                        return (
                          <li key={`${edge.from}-${edge.to}-${edge.protocol}`}>
                            {incoming ? 'From' : 'To'} {other.label} · {edge.protocol}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/8 space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Engineering Guarantees
              </div>
              {project.engineeringHighlights.slice(0, 2).map((hl) => (
                <p key={hl} className="text-[11px] text-slate-400 leading-relaxed">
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
