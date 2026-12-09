import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Mail,
  Printer,
  X,
} from 'lucide-react';
import { CP_PROFILES, PROFILE_DATA, PROJECTS_DATA } from '../../config/portfolioData';

interface RecruiterBriefModalProps {
  open: boolean;
  onClose: () => void;
}

export const RecruiterBriefModal: React.FC<RecruiterBriefModalProps> = ({
  open,
  onClose,
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!open) return null;

  const plainTextSummary = `LOKESH AGARWAL — Software Development Engineer (SDE)
Institution: ${PROFILE_DATA.fullInstitution}
Status: ${PROFILE_DATA.availability}
Email: ${PROFILE_DATA.email}
GitHub: ${PROFILE_DATA.links.github}
LinkedIn: ${PROFILE_DATA.links.linkedin}
Codeforces: ${PROFILE_DATA.links.codeforces} | LeetCode: ${PROFILE_DATA.links.leetcode}

CORE TECHNICAL STACK:
- Languages: C++20, TypeScript, JavaScript (ES2024), Python, C, Java
- Frontend: React 19, Next.js, Redux Toolkit, Tailwind CSS v4, Three.js / WebGL
- Backend & DB: Node.js, Express 5, MongoDB, PostgreSQL, MySQL, Redis
- Cloud & Infra: AWS, Docker, Kubernetes, Playwright / Browserbase, Jenkins, Git

FLAGSHIP SYSTEMS:
1. Rank Pilot (${PROJECTS_DATA[0].liveUrl}) — React 19, TS, Express 5, MongoDB, Browserbase Playwright, Gemini AI. Async worker pipeline with 5m stale-job recovery, 06:00 UTC cron sweeps, atomic quota rollback, and 100% in-memory MongoDB integration tests.
2. SkillHawk — Zero-dependency static security scanner for AI Agent SKILL.md manifests and MCP configurations.
3. Apache Maven Shared Utils — Cross-platform Java OS process execution & non-deadlocking StreamPumper threads.`;

  const copyBrief = async () => {
    await navigator.clipboard.writeText(plainTextSummary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  const copyEmail = async () => {
    await navigator.clipboard.writeText(PROFILE_DATA.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl studio-modal p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="font-mono text-xs text-emerald-300 mb-1.5">
              ● {PROFILE_DATA.availability.toUpperCase()}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {PROFILE_DATA.name}
            </h2>
            <p className="mt-1 text-sm text-slate-400 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-sky-300" />
              <span>{PROFILE_DATA.fullInstitution}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyBrief}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer"
            >
              {copiedSummary ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedSummary ? 'Copied Brief' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-2 text-xs sm:text-sm text-slate-300">
            <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300 mb-2">
              Technical Stack
            </div>
            <p><strong className="text-white">Languages:</strong> C++20, TypeScript, JS, Python, C, Java</p>
            <p><strong className="text-white">Backend:</strong> Node.js, Express 5, MongoDB, PostgreSQL, Redis</p>
            <p><strong className="text-white">Frontend:</strong> React 19, Next.js, Redux Toolkit, Three.js</p>
            <p><strong className="text-white">Cloud:</strong> AWS, Docker, Kubernetes, Playwright, Jenkins</p>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-2.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300 mb-2">
              Competitive Programming
            </div>
            {CP_PROFILES.map((cp) => (
              <a
                key={cp.id}
                href={cp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 text-xs hover:border-white/25 transition-colors"
              >
                <span className="font-medium text-white">
                  {cp.platform} <span className="font-mono text-slate-400">@{cp.handle}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-sky-300">
                  {cp.stat} <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.02] p-4 space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
            Selected Systems Engineering
          </div>
          {PROJECTS_DATA.slice(0, 3).map((p) => (
            <div key={p.id} className="border-b border-white/6 last:border-none pb-3 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-white">{p.title}</span>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-300 hover:underline inline-flex items-center gap-1"
                    >
                      Live <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                  <a
                    href={p.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-white inline-flex items-center gap-1"
                  >
                    Code <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{p.summary}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs text-white hover:bg-white/12 cursor-pointer"
          >
            {copiedEmail ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Mail className="h-3.5 w-3.5 text-sky-300" />
            )}
            <span>{copiedEmail ? 'Email Copied!' : PROFILE_DATA.email}</span>
          </button>

          <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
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
      </div>
    </div>
  );
};
