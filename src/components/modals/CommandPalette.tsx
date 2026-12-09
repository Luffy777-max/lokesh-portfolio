import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Copy,
  Cpu,
  FileText,
  Mail,
  Orbit,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { PROFILE_DATA } from '../../config/portfolioData';
import { ChapterId } from '../../types/portfolio';
import { useDialog } from '../../hooks/useDialog';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigateChapter: (chapter: ChapterId) => void;
  onToggleFreeOrbit: () => void;
  onOpenResume: () => void;
  onCopyEmail: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigateChapter,
  onToggleFreeOrbit,
  onOpenResume,
  onCopyEmail,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useDialog({ open, onClose, initialFocusRef: inputRef });

  const actions = useMemo(
    () => [
      {
        id: 'resume',
        label: 'Open 30s SDE Resume Snapshot',
        group: 'Hiring',
        icon: <FileText className="h-4 w-4 text-sky-300" />,
        run: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'email',
        label: `Copy Email (${PROFILE_DATA.email})`,
        group: 'Hiring',
        icon: <Copy className="h-4 w-4 text-emerald-300" />,
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: 'ch-hero',
        label: 'Fly Camera → 01 Workstation Overview',
        group: '3D Chapters',
        icon: <Cpu className="h-4 w-4 text-slate-300" />,
        run: () => {
          onNavigateChapter('hero');
          onClose();
        },
      },
      {
        id: 'ch-stack',
        label: 'Fly Camera → 02 Tactile 3D Mechanical Keycaps',
        group: '3D Chapters',
        icon: <Code2 className="h-4 w-4 text-sky-300" />,
        run: () => {
          onNavigateChapter('stack');
          onClose();
        },
      },
      {
        id: 'ch-projects',
        label: 'Fly Camera → 03 Ultrawide System Monitor & Projects',
        group: '3D Chapters',
        icon: <Cpu className="h-4 w-4 text-indigo-300" />,
        run: () => {
          onNavigateChapter('projects');
          onClose();
        },
      },
      {
        id: 'ch-algo',
        label: 'Fly Camera → 04 3D Shortest-Path Graph & CP',
        group: '3D Chapters',
        icon: <Trophy className="h-4 w-4 text-amber-300" />,
        run: () => {
          onNavigateChapter('algorithms');
          onClose();
        },
      },
      {
        id: 'ch-contact',
        label: 'Fly Camera → 05 Contact & Studio Horizon',
        group: '3D Chapters',
        icon: <Mail className="h-4 w-4 text-emerald-300" />,
        run: () => {
          onNavigateChapter('contact');
          onClose();
        },
      },
      {
        id: 'free-cam',
        label: 'Toggle Free 3D Orbit Camera',
        group: '3D Camera',
        icon: <Orbit className="h-4 w-4 text-sky-300" />,
        run: () => {
          onToggleFreeOrbit();
          onClose();
        },
      },
      {
        id: 'github',
        label: 'Open GitHub (@luffy777-max)',
        group: 'Profiles',
        icon: <ArrowUpRight className="h-4 w-4 text-slate-300" />,
        run: () => {
          window.open(PROFILE_DATA.links.github, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn (Lokesh Agarwal • IIIT Una)',
        group: 'Profiles',
        icon: <ArrowUpRight className="h-4 w-4 text-sky-300" />,
        run: () => {
          window.open(PROFILE_DATA.links.linkedin, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'cf',
        label: 'Open Codeforces (@Luffy_x)',
        group: 'Profiles',
        icon: <ArrowUpRight className="h-4 w-4 text-indigo-300" />,
        run: () => {
          window.open(PROFILE_DATA.links.codeforces, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'lc',
        label: 'Open LeetCode (@lokesh_777)',
        group: 'Profiles',
        icon: <ArrowUpRight className="h-4 w-4 text-amber-300" />,
        run: () => {
          window.open(PROFILE_DATA.links.leetcode, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ],
    [onClose, onCopyEmail, onNavigateChapter, onOpenResume, onToggleFreeOrbit]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep the highlighted row on screen while arrowing through a long list.
  useEffect(() => {
    if (!open) return;
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open, filtered.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex]);

  if (!open) return null;

  const activeId = filtered[activeIndex] ? `cmd-${filtered[activeIndex].id}` : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm px-4 pt-24"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg overflow-hidden rounded-3xl studio-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search className="h-4 w-4 text-sky-300 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={activeId}
            aria-label="Search commands"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to 3D station, resume, or profile..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the command palette"
            className="rounded-full p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          id="command-results"
          role="listbox"
          aria-label="Commands"
          className="max-h-[340px] overflow-y-auto p-2"
        >
          {filtered.length === 0 && (
            <p className="px-4 py-6 text-center font-mono text-xs text-slate-500">
              No command matches “{query.trim()}”.
            </p>
          )}
          {filtered.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                id={`cmd-${item.id}`}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="option"
                aria-selected={active}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={item.run}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                  active ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-mono text-[10px] uppercase text-slate-500 ml-3 shrink-0">
                  {item.group}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
