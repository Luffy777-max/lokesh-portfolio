import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, GraduationCap, Mail, Printer, X } from 'lucide-react';
import {
  CP_PROFILES,
  CP_VERIFICATION_NOTE,
  CP_VERIFIED_ON,
  KEYCAP_SKILLS,
  PROFILE_DATA,
  PROJECTS_DATA,
  SKILL_LEVEL_LABEL,
} from '../../config/portfolioData';
import { SkillLevel } from '../../types/portfolio';
import { copyToClipboard } from '../../utils/clipboard';
import { formatIsoDate } from '../../utils/dates';
import { useDialog } from '../../hooks/useDialog';

interface RecruiterBriefModalProps {
  onClose: () => void;
}

const LEVELS: SkillLevel[] = ['core', 'familiar', 'exploring'];

const byLevel = (level: SkillLevel) =>
  KEYCAP_SKILLS.filter((skill) => skill.level === level).map((skill) => skill.name);

function plainTextSummary() {
  const work = PROJECTS_DATA.map(
    (project) =>
      `- ${project.title}${project.liveUrl ? ` (${project.liveUrl})` : ''}\n  ${project.summary}`,
  ).join('\n');

  return [
    `${PROFILE_DATA.name.toUpperCase()} — ${PROFILE_DATA.role}`,
    `${PROFILE_DATA.fullInstitution}`,
    `${PROFILE_DATA.availability}`,
    `Email: ${PROFILE_DATA.email}`,
    `GitHub: ${PROFILE_DATA.links.github}`,
    `LinkedIn: ${PROFILE_DATA.links.linkedin}`,
    '',
    'STACK',
    `- Core: ${byLevel('core').join(', ')}`,
    `- Familiar: ${byLevel('familiar').join(', ')}`,
    `- Exploring: ${byLevel('exploring').join(', ')}`,
    '',
    'COMPETITIVE PROGRAMMING',
    ...CP_PROFILES.map((cp) => `- ${cp.platform} @${cp.handle}: ${cp.stat} (${cp.rank})`),
    `- Figures as of ${formatIsoDate(CP_VERIFIED_ON)}`,
    '',
    'SELECTED WORK',
    work,
  ].join('\n');
}

/** A one-screen snapshot a recruiter can read, copy or print. */
export const RecruiterBriefModal: React.FC<RecruiterBriefModalProps> = ({ onClose }) => {
  const [copyResult, setCopyResult] = useState<{ target: 'summary' | 'email'; ok: boolean } | null>(
    null,
  );
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useDialog({ onClose, initialFocusRef: closeRef });

  useEffect(() => {
    if (!copyResult?.ok) return;
    const timer = window.setTimeout(() => setCopyResult(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copyResult]);

  const copy = async (text: string, target: 'summary' | 'email') => {
    const panel = panelRef.current;
    const ok = await copyToClipboard(text);
    if (panel?.isConnected) setCopyResult({ target, ok });
  };
  const copiedSummary = copyResult?.target === 'summary' && copyResult.ok;
  const copiedEmail = copyResult?.target === 'email' && copyResult.ok;
  const copyFailed = copyResult?.ok === false;
  const statusMessage = copyFailed
    ? 'Clipboard unavailable. You can select and copy text manually.'
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6 overflow-y-auto print:static print:block print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-title"
        tabIndex={-1}
        className="relative my-auto w-full max-w-3xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl studio-modal p-4 sm:p-8 focus:outline-none print:max-h-none print:overflow-visible print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5 print:border-slate-300">
          <div>
            <div className="font-mono text-xs text-emerald-300 mb-1.5 print:text-slate-600">
              ● {PROFILE_DATA.availability.toUpperCase()}
            </div>
            <h2
              id="brief-title"
              className="font-display text-2xl sm:text-3xl font-bold text-white print:text-slate-900"
            >
              {PROFILE_DATA.name}
            </h2>
            <p className="mt-1 text-sm text-slate-400 flex items-center gap-2 print:text-slate-600">
              <GraduationCap className="h-4 w-4 text-sky-300 print:hidden" />
              <span>
                {PROFILE_DATA.role} · {PROFILE_DATA.fullInstitution}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => copy(plainTextSummary(), 'summary')}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer"
            >
              {copiedSummary ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedSummary ? 'Copied brief' : 'Copy summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden min-h-11 items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer sm:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close the resume snapshot"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p role="status" className="w-full text-xs text-slate-300 empty:sr-only print:hidden">
            {copyResult?.target === 'summary' ? statusMessage || 'Summary copied.' : ''}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-2 text-xs sm:text-sm text-slate-300 print:border-slate-300 print:bg-white print:text-slate-700">
            <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300 mb-2 print:text-slate-500">
              Technical stack
            </div>
            {LEVELS.map((level) => (
              <p key={level}>
                <strong className="text-white print:text-slate-900">
                  {SKILL_LEVEL_LABEL[level]}:
                </strong>{' '}
                {byLevel(level).join(', ')}
              </p>
            ))}
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-2.5 print:border-slate-300 print:bg-white">
            <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300 mb-2 print:text-slate-500">
              Competitive programming
            </div>
            {CP_PROFILES.map((cp) => (
              <a
                key={cp.id}
                href={cp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 text-xs hover:border-white/25 transition-colors print:min-h-0 print:border-slate-300"
              >
                <span className="font-medium text-white print:text-slate-900">
                  {cp.platform}{' '}
                  <span className="font-mono text-slate-400 print:text-slate-600">
                    @{cp.handle}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-sky-300 print:text-slate-700">
                  {cp.stat} <ExternalLink className="h-3 w-3 print:hidden" />
                </span>
              </a>
            ))}
            <p className="font-mono text-[11px] text-slate-400 print:text-slate-600">
              {CP_VERIFICATION_NOTE}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-3 print:border-slate-300 print:bg-white">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300 print:text-slate-500">
            Selected work
          </div>
          {PROJECTS_DATA.map((project) => (
            <div
              key={project.id}
              className="border-b border-white/6 last:border-none pb-3 last:pb-0 print:border-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-white print:text-slate-900">
                  {project.title}
                </span>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.shortTitle} live app`}
                      className="text-emerald-300 hover:underline inline-flex items-center gap-1 print:text-slate-700"
                    >
                      Live <ExternalLink className="h-2.5 w-2.5 print:hidden" />
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.shortTitle} source code`}
                    className="text-slate-300 hover:text-white inline-flex items-center gap-1 print:text-slate-700"
                  >
                    Code <ExternalLink className="h-2.5 w-2.5 print:hidden" />
                  </a>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed print:text-slate-600">
                {project.summary}
              </p>
              <p className="mt-1 font-mono text-[10px] text-slate-500 print:text-slate-500">
                {project.techStack.join(' · ')}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => copy(PROFILE_DATA.email, 'email')}
            className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-left font-mono text-xs text-white hover:bg-white/12 cursor-pointer print:min-h-0 print:border-slate-400 print:bg-white print:text-slate-900"
          >
            {copiedEmail ? (
              <Check className="h-3.5 w-3.5 text-emerald-400 print:text-slate-700" />
            ) : (
              <Mail className="h-3.5 w-3.5 text-sky-300 print:text-slate-700" />
            )}
            <span className="[overflow-wrap:anywhere]">
              <span className={copiedEmail ? 'print:hidden' : undefined}>
                {copiedEmail ? 'Email copied' : PROFILE_DATA.email}
              </span>
              {copiedEmail && <span className="hidden print:inline">{PROFILE_DATA.email}</span>}
            </span>
          </button>

          <div className="flex items-center gap-3 text-xs font-medium text-slate-300 print:text-slate-700">
            <a
              href={PROFILE_DATA.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              LinkedIn ↗
            </a>
            <a
              href={PROFILE_DATA.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              GitHub ↗
            </a>
          </div>
        </div>
        <p role="status" className="mt-3 text-xs text-slate-300 empty:sr-only print:hidden">
          {copyResult?.target === 'email' ? statusMessage || 'Email copied.' : ''}
        </p>
      </div>
    </div>
  );
};
