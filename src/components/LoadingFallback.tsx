export const AppLoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-blue-200"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 border-r-blue-600 animate-spin"></div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <p className="text-lg font-medium text-gray-800">Loading your dashboard</p>
        <p className="text-sm text-gray-600">Please wait while we set things up...</p>
      </div>
    </div>
  </div>
);

export const InitializationErrorFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
    <div className="max-w-md w-full mx-4 p-8 bg-white rounded-lg shadow-lg">
      <div className="flex justify-center mb-4">
        <div className="text-yellow-500">
          <svg
            className="w-16 h-16"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4v2m0 4v2M12 3a9 9 0 110 18 9 9 0 010-18z"
            />
          </svg>
        </div>
      </div>
      <h2 className="text-center text-xl font-semibold text-gray-900 mb-2">
        Initializing Application
      </h2>
      <p className="text-center text-gray-600 mb-6">
        Taking longer than expected. This might be a network issue.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
      >
        Retry
      </button>
    </div>
  </div>
);
