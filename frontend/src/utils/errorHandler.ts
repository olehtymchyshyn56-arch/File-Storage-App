interface ErrorInfo {
  componentStack?: string;
  errorBoundary?: string;
}

export class AppError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number,
    public context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = {
  logError: (error: Error, errorInfo?: ErrorInfo) => {
    console.error('Application Error:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo?.componentStack,
      errorBoundary: errorInfo?.errorBoundary,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    });
  },

  handleApiError: (error: any) => {
    if (error.response) {
      const { status, data } = error.response;
      console.error('API Error:', {
        status,
        data,
        url: error.config?.url,
        method: error.config?.method,
      });
      
      let message = data?.message || 'Server error occurred';
      
      if (status === 413) {
        message = 'File too large - please choose a smaller file';
      } else if (status === 415) {
        message = 'File type not supported';
      } else if (status === 500) {
        message = 'Server error - please try again later';
      }
      
      return new AppError(
        message,
        'API_ERROR',
        status,
        { response: data, url: error.config?.url }
      );
    } else if (error.request) {
      console.error('Network Error:', {
        message: error.message,
        url: error.config?.url,
        method: error.config?.method,
        code: error.code,
      });
      
      let message = 'Network error - please check your connection';
      
      if (error.code === 'ECONNABORTED') {
        message = 'Request timeout - please try again with a smaller file or check your connection';
      } else if (error.code === 'ERR_CONNECTION_RESET') {
        message = 'Connection was reset - please try again';
      } else if (error.code === 'ERR_NETWORK') {
        message = 'Network error - please check your internet connection';
      }
      
      return new AppError(
        message,
        'NETWORK_ERROR',
        0,
        { url: error.config?.url, code: error.code }
      );
    } else {
      console.error('Request Setup Error:', error.message);
      return new AppError(
        'Request setup error',
        'REQUEST_ERROR',
        0
      );
    }
  },

  handleAsyncError: (error: unknown) => {
    if (error instanceof AppError) {
      return error;
    }
    
    if (error instanceof Error) {
      return new AppError(
        error.message,
        'ASYNC_ERROR',
        0,
        { originalError: error }
      );
    }
    
    return new AppError(
      'Unknown error occurred',
      'UNKNOWN_ERROR',
      0,
      { originalError: error }
    );
  },
};

window.addEventListener('error', (event) => {
  errorHandler.logError(event.error, {
    componentStack: 'Global Error Handler',
  });
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Promise Rejection:', event.reason);
  errorHandler.logError(
    event.reason instanceof Error 
      ? event.reason 
      : new Error(String(event.reason)),
    {
      componentStack: 'Unhandled Promise Rejection',
    }
  );
});

export default errorHandler;
