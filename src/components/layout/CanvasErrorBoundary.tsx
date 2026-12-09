import React from 'react';

interface CanvasErrorBoundaryProps {
  children: React.ReactNode;
  onUnavailable: () => void;
}

interface CanvasErrorBoundaryState {
  failed: boolean;
}

/**
 * Keeps the portfolio readable if WebGL or the scene throws: the DOM chapters
 * stay fully usable and only the 3D backdrop degrades to a static gradient.
 */
export class CanvasErrorBoundary extends React.Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('3D studio failed to render', error);
    this.props.onUnavailable();
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 no-print"
          style={{
            background:
              'radial-gradient(circle at 62% 45%, #0d1b2e 0%, #06070b 62%, #05060a 100%)',
          }}
        />
      );
    }
    return this.props.children;
  }
}
