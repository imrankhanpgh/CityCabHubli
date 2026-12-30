import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Global React error boundary catching unexpected runtime or Firestore failures gracefully.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Something went wrong while loading this page.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      let friendly =
        'We ran into a temporary issue loading this view. Please refresh or go back to the homepage.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = `Database message: ${parsed.error}`;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ backgroundColor: 'var(--brand-bg)', color: 'var(--brand-text)' }}
        >
          <div
            className="max-w-md w-full rounded-xl p-8 text-center border"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <h1 className="text-2xl font-semibold mb-3">Unable to display page</h1>
            <p className="text-sm mb-6" style={{ color: 'var(--brand-muted)' }}>
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
