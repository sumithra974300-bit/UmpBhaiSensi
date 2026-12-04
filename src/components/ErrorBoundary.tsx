import {Component, ErrorInfo, ReactNode} from 'react';
import {AlertTriangle, RotateCcw} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false, errorMessage: null};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UMP BHAI UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ump-backdrop min-h-screen flex items-center justify-center px-4 py-8">
          <div className="ump-glass-card w-full max-w-md rounded-[28px] p-6 sm:p-7 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl border border-amber-400/40 bg-amber-500/15 flex items-center justify-center text-amber-300">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-xl font-extrabold text-white">
                Something Went Wrong
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                We hit an unexpected issue while connecting your session. Please reload the page to
                continue.
              </p>
              {this.state.errorMessage && !this.state.errorMessage.startsWith('{') && (
                <p className="text-xs text-amber-200/90 break-words">{this.state.errorMessage}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ump-cta-button w-full h-12 px-5 rounded-2xl inline-flex items-center justify-center gap-2 text-sm font-bold text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
