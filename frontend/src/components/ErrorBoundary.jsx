/**
 * components/ErrorBoundary.jsx
 *
 * Shows a message and a reload button when a page crashes while rendering.
 */

import React from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Page crashed:', error, errorInfo);
  }

  handleRestart = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-[#14142a]/60 border border-white/10 rounded-2xl max-w-xl mx-auto my-12 space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
            <ShieldAlert size={26} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Something went wrong</h2>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              This page could not be shown. Reloading usually fixes it.
            </p>
          </div>
          <button
            onClick={this.handleRestart}
            className="btn-secondary text-xs py-2 px-4 flex items-center gap-1.5 hover:text-white"
          >
            <RefreshCw size={13} />
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
