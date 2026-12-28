import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'حدث خطأ غير متوقع.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF6F2] px-6 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="text-2xl font-semibold text-[#2A1F1D]">تعذّر تحميل هذه الصفحة</h1>
            <p className="text-sm text-[#5E4F4A] leading-7">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '/';
              }}
              className="px-6 py-2.5 bg-[#2A1F1D] text-white text-sm font-medium hover:bg-[#6E2C3E] transition-colors"
            >
              العودة إلى الرئيسية
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
