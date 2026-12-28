import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { PROFILE_DATA } from '../../config/portfolioData';
import { copyToClipboard } from '../../utils/clipboard';

interface ContactChapterProps {
  onOpenResume: () => void;
  onOpenCommand: () => void;
}

export const ContactChapter: React.FC<ContactChapterProps> = ({ onOpenResume, onOpenCommand }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyEmail = async () => {
    const ok = await copyToClipboard(PROFILE_DATA.email);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setCopyStatus(ok ? 'copied' : 'failed');
    timerRef.current = ok
      ? window.setTimeout(() => {
          setCopyStatus('idle');
          timerRef.current = null;
        }, 2200)
      : null;
  };

  return (
    <section
      id="chapter-contact"
      data-chapter="contact"
      className="studio-chapter px-4 sm:px-8 lg:px-14"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="studio-chapter-card pointer-events-auto max-w-md rounded-3xl studio-card p-4 sm:p-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>{PROFILE_DATA.availability.toUpperCase()}</span>
          </div>

          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
            Let&apos;s Build Something <span className="text-studio-gradient">Resilient.</span>
          </h2>

          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            Hiring for Software Development Engineer roles or collaborating on systems &amp; open
            source? Reach out anytime.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6">
            <button
              type="button"
              aria-label={`Copy email address: ${PROFILE_DATA.email}`}
              onClick={copyEmail}
              className="studio-touch-target inline-flex max-w-full items-center gap-2 rounded-full bg-white px-3.5 py-2 text-left text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer sm:px-5"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Copied email!</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0 wrap-anywhere">{PROFILE_DATA.email}</span>
                </>
              )}
            </button>

            <a
              href={PROFILE_DATA.links.email}
              className="studio-touch-target inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:border-white/30 transition-colors"
            >
              <Mail aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
              <span>Mail App</span>
            </a>
          </div>

          <p
            role="status"
            className={copyStatus === 'failed' ? 'mt-2 text-xs text-slate-300' : 'sr-only'}
          >
            {copyStatus === 'failed'
              ? 'Could not copy the email address. Use Mail App instead.'
              : copyStatus === 'copied'
                ? 'Email address copied.'
                : ''}
          </p>

          <div className="mt-4 border-t border-white/8 pt-1 text-xs text-slate-400 sm:mt-6 sm:pt-2">
            <div className="flex flex-wrap items-center gap-x-3">
              <a
                href={PROFILE_DATA.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-touch-target inline-flex items-center hover:text-white transition-colors"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE_DATA.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-touch-target inline-flex items-center hover:text-white transition-colors"
              >
                GitHub ↗
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                className="studio-touch-target text-sky-300 hover:underline cursor-pointer"
              >
                Resume Snapshot
              </button>
              <button
                type="button"
                onClick={onOpenCommand}
                className="studio-touch-target text-slate-400 hover:text-white cursor-pointer"
              >
                <span aria-hidden="true">⌘K </span>Commands
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
