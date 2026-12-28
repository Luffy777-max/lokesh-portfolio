import React, { useMemo, useRef, useState } from 'react';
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
  onClose: () => void;
  onNavigateChapter: (chapter: ChapterId) => void;
  onToggleFreeOrbit: () => void;
  sceneReady: boolean;
  onOpenResume: () => void;
  onCopyEmail: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  onClose,
  onNavigateChapter,
  onToggleFreeOrbit,
  sceneReady,
  onOpenResume,
  onCopyEmail,
}) => {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useDialog({ onClose, initialFocusRef: inputRef });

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
        label: 'Open LeetCode (@Lokesh_777)',
        group: 'Profiles',
        icon: <ArrowUpRight className="h-4 w-4 text-amber-300" />,
        run: () => {
          window.open(PROFILE_DATA.links.leetcode, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ],
    [onClose, onCopyEmail, onNavigateChapter, onOpenResume, onToggleFreeOrbit],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actions.filter((action) => {
      if (action.id === 'free-cam' && !sceneReady) return false;
      return !q || action.label.toLowerCase().includes(q) || action.group.toLowerCase().includes(q);
    });
  }, [actions, query, sceneReady]);

  const activeIndex = Math.max(
    0,
    filtered.findIndex((item) => item.id === selectedId),
  );
  const activeItem = filtered[activeIndex];
  const activeId = activeItem ? `cmd-${activeItem.id}` : undefined;

  // Only the combobox owns these keys; focused buttons keep their native behavior.
  const onSearchKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || !activeItem) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (activeIndex + step + filtered.length) % filtered.length;
      setSelectedId(filtered[next].id);
      listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      activeItem.run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/70 px-4 pb-4 pt-[clamp(1rem,5dvh,2rem)] backdrop-blur-sm sm:pt-[clamp(1rem,12dvh,6rem)] no-print"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        tabIndex={-1}
        className="w-full max-w-lg overflow-hidden rounded-3xl studio-modal focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <Search className="h-4 w-4 text-sky-300 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="command-results"
            aria-activedescendant={activeId}
            aria-label="Search commands"
            value={query}
            onKeyDown={onSearchKey}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedId(null);
              if (listRef.current) listRef.current.scrollTop = 0;
            }}
            placeholder="Search chapters, resume, profiles…"
            className="w-full min-w-0 bg-transparent text-base text-white placeholder-slate-500 sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the command palette"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          ref={listRef}
          id="command-results"
          role="listbox"
          aria-label="Commands"
          className="max-h-[min(340px,60dvh)] overflow-y-auto overscroll-contain p-2 empty:p-0"
        >
          {filtered.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                id={`cmd-${item.id}`}
                type="button"
                role="option"
                aria-selected={active}
                // The listbox is driven by the input's arrow keys and
                // aria-activedescendant, so options stay out of the tab order
                // and never steal focus from the search field.
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onClick={item.run}
                className={`flex min-h-11 w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer sm:px-4 ${
                  active ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3 [&>svg]:shrink-0">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                <span className="sr-only ml-3 shrink-0 font-mono text-[10px] uppercase text-slate-500 sm:not-sr-only">
                  {item.group}
                </span>
              </button>
            );
          })}
        </div>
        <p
          role="status"
          className="break-words px-4 py-6 text-center font-mono text-xs text-slate-400 empty:sr-only"
        >
          {filtered.length === 0 ? `No command matches “${query.trim()}”.` : ''}
        </p>
      </div>
    </div>
  );
};
