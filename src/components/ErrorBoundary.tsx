import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let friendly = 'Something went wrong while loading this page.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Quota exceeded')) {
          friendly = 'Daily database usage quota was reached. Please try again tomorrow.';
        } else if (parsed.error.includes('permission')) {
          friendly = 'You do not have permission to perform this action.';
        }
      }
    } catch {
      // Keep friendly fallback message.
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error): void {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F3EC] text-[#1D2828] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-8 text-center">
            <img
              src="/assets/maza-wok-logo.png"
              alt="Maza Wok"
              className="w-16 h-16 rounded-full mx-auto mb-4"
            />
            <h1 className="font-display text-2xl font-semibold text-[#1B3738] mb-2">
              Unable to load page
            </h1>
            <p className="text-[#4A5656] text-base mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 rounded-lg bg-[#315D5E] text-[#FAF7F0] text-sm font-semibold hover:bg-[#264B4C] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
