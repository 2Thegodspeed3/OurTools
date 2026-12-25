'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ot-card flex flex-col items-center justify-center px-6 py-14 text-center">
          <AlertTriangle className="mb-3 h-7 w-7 text-amber-400" />
          <h2 className="text-lg font-semibold text-[#F5F5F7]">Something went wrong</h2>
          <p className="mt-2 max-w-md text-sm text-[#92909F]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="ot-btn-primary mt-5 inline-flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try again</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
