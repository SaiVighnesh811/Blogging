import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-red-100">
            <AlertTriangle className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-dark mb-2">Something went wrong</h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            We encountered an unexpected error while trying to display this section.
          </p>
          <details className="whitespace-pre-wrap text-left text-xs bg-red-50 p-4 rounded-xl text-red-400 max-w-xl overflow-x-auto border border-red-100 mb-6">
            <summary className="cursor-pointer font-bold select-none text-red-500 mb-2">View Error Log</summary>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
          <Link to="/feed" onClick={() => this.setState({ hasError: false })} className="px-6 py-2.5 gradient-btn rounded-xl font-semibold shadow-sm hover:shadow-md transition-all text-white">
            Return to Feed
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
