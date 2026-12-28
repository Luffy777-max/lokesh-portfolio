import React from 'react';
import { PROFILE_DATA } from '../../config/portfolioData';

interface RootErrorBoundaryState {
  failed: boolean;
}

/** Last line of defence: a broken render must not leave a blank page. */
export class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  RootErrorBoundaryState
> {
  state: RootErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): RootErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Portfolio failed to render', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#06070b] px-6 text-slate-200">
        <div className="max-w-md rounded-3xl studio-card p-8">
          <h1 className="font-display text-2xl font-bold text-white">
            Something broke while loading the studio.
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Reloading usually fixes it. If it does not, email me directly and I will send the
            details.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-100 cursor-pointer"
            >
              Reload
            </button>
            <a
              href={PROFILE_DATA.links.email}
              className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-white hover:border-white/30"
            >
              {PROFILE_DATA.email}
            </a>
          </div>
        </div>
      </main>
    );
  }
}
