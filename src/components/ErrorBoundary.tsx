import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  moduleLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Stitch-styled React Error Boundary wrapping lazy-loaded workspace modules
 * so unexpected runtime errors show a clean recovery panel instead of a blank screen.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[MarketLens AI] Module ErrorBoundary caught:', error, info.componentStack);
  }

  public componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  private handleReloadModule = (): void => {
    this.setState({ hasError: false, errorMessage: null });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-8 max-w-xl mx-auto my-8 flex flex-col items-center text-center gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="w-12 h-12 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/30 text-[#F59E0B] flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-[18px] font-semibold text-[#0F172A]">
              {this.props.moduleLabel
                ? `Unable to display ${this.props.moduleLabel}`
                : 'Something went wrong in this module'}
            </h2>
            <p className="text-[13px] text-[#475569] leading-[20px]">
              Your Brand DNA and campaign data remain safely saved in your browser. Reload this module to continue working.
            </p>
            {this.state.errorMessage && (
              <p className="text-[12px] font-mono text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 mt-1">
                {this.state.errorMessage}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={this.handleReloadModule}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reload Module</span>
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
