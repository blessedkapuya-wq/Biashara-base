import React from 'react';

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
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while syncing with BiasharaBase.';
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
        };
        if (parsed.error?.toLowerCase().includes('permission')) {
          friendly =
            'Permission denied: sign in with an authorized creator account to perform this action.';
        } else if (parsed.error) {
          friendly = parsed.error;
        }
      } catch {
        friendly = this.state.message;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0A0D12] p-6 text-[#EDF2F7]">
          <div className="max-w-md w-full rounded-lg border border-[#1F2937] bg-[#11161F] p-6 space-y-4">
            <h1 className="font-display text-lg font-semibold text-[#E5A93C]">
              BiasharaBase Sync Notice
            </h1>
            <p className="text-xs leading-relaxed text-[#CBD5E1]">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0A0D12] hover:bg-[#F3C15A] cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
