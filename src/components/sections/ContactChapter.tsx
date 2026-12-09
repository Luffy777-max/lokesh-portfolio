import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { PROFILE_DATA } from '../../config/portfolioData';
import { copyToClipboard } from '../../utils/clipboard';

interface ContactChapterProps {
  onOpenResume: () => void;
  onOpenCommand: () => void;
}

export const ContactChapter: React.FC<ContactChapterProps> = ({
  onOpenResume,
  onOpenCommand,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyEmail = async () => {
    if (!(await copyToClipboard(PROFILE_DATA.email))) return;
    setCopiedEmail(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
      timerRef.current = null;
    }, 2200);
  };

  return (
    <section
      id="chapter-contact"
      data-chapter="contact"
      className="min-h-screen w-full flex items-end lg:items-center px-4 sm:px-8 lg:px-14 py-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="pointer-events-auto max-w-md rounded-3xl studio-card p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>{PROFILE_DATA.availability.toUpperCase()}</span>
          </div>

          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
            Let&apos;s Build Something{' '}
            <span className="text-studio-gradient">Resilient.</span>
          </h2>

          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            Hiring for Software Development Engineer roles or collaborating on systems
            &amp; open source? Reach out anytime.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-100 transition-colors cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied Email!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{PROFILE_DATA.email}</span>
                </>
              )}
            </button>

            <a
              href={PROFILE_DATA.links.email}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white hover:border-white/30 transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-sky-300" />
              <span>Mail App</span>
            </a>
          </div>

          <div className="mt-6 pt-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <a
                href={PROFILE_DATA.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE_DATA.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub ↗
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                className="text-sky-300 hover:underline cursor-pointer"
              >
                Resume Snapshot
              </button>
              <button
                type="button"
                onClick={onOpenCommand}
                className="hidden sm:inline text-slate-400 hover:text-white cursor-pointer"
              >
                ⌘K Commands
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
