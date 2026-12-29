import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Surya Panchang ErrorBoundary caught:', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    try {
      localStorage.removeItem('surya_panchang_state_v1');
    } catch {
      // Ignore storage errors
    }
    window.location.href = window.location.pathname;
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: '#FAF6EE', color: '#241914' }}
      >
        <div
          className="max-w-md w-full rounded-2xl border p-6 text-center space-y-4 shadow-lg"
          style={{ background: '#FFFDF8', borderColor: '#E6D9C6' }}
        >
          <div className="text-3xl">☀️</div>
          <h1 className="font-display text-3xl font-bold">Something went wrong</h1>
          <p className="text-sm" style={{ color: '#6E5849' }}>
            {this.state.message}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
              style={{ background: '#C2410C' }}
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: '#E6D9C6', color: '#241914' }}
            >
              Reset Saved Preferences
            </button>
          </div>
        </div>
      </div>
    );
  }
}
