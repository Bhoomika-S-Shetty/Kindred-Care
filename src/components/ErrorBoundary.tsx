import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMessage =
      'Something unexpected happened while saving or loading your care information.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.includes('Quota exceeded')) {
          displayMessage =
            'Daily database usage limit was reached. Your data is safe and quota resets tomorrow.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          displayMessage =
            'Your session could not access this care record. Please sign in again and retry.';
        } else {
          displayMessage = parsed.error;
        }
      }
    } catch {
      if (error.message) {
        displayMessage = error.message;
      }
    }
    return { hasError: true, message: displayMessage };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white flex items-center justify-center p-6">
          <div className="w-full max-w-lg p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-red-700 dark:border-red-500 space-y-5">
            <div className="flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertTriangle className="w-8 h-8 shrink-0" aria-hidden="true" />
              <h1 className="text-2xl font-extrabold">
                Unable to Complete Action
              </h1>
            </div>
            <p className="text-lg text-slate-800 dark:text-slate-200 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-base flex items-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-5 h-5" aria-hidden="true" />
              <span>Reload Kindred Care</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
