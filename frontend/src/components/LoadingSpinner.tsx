import React from 'react'

interface LoadingSpinnerProps {
  fullPage?: boolean
  message?: string
}

export default function LoadingSpinner({ fullPage = false, message = 'Loading...' }: LoadingSpinnerProps) {
  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-90 flex flex-col items-center justify-center z-50">
        <div className="relative w-24 h-24">
          {/* Outer growing ring */}
          <div 
            className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-blue-400"
            style={{ animation: 'spin 2s linear infinite' }}
          ></div>
          
          {/* Middle growing ring */}
          <div 
            className="absolute inset-2 rounded-full border-3 border-transparent border-b-blue-600 border-l-blue-300"
            style={{ animation: 'spinReverse 3s linear infinite' }}
          ></div>
          
          {/* Inner pulse ring */}
          <div 
            className="absolute inset-4 rounded-full border-2 border-blue-500"
            style={{ animation: 'pulse 1.5s ease-in-out infinite' }}
          ></div>
          
          {/* Center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 bg-blue-600 rounded-full" style={{ animation: 'grow 1.5s ease-in-out infinite' }}></div>
          </div>
        </div>
        <p className="mt-6 text-lg font-semibold text-slate-700">{message}</p>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes spinReverse {
            from { transform: rotate(360deg); }
            to { transform: rotate(0deg); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
          }
          @keyframes grow {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.5); opacity: 0.5; }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative w-16 h-16">
        {/* Outer spinning ring */}
        <div 
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-blue-400"
          style={{ animation: 'spin 2s linear infinite' }}
        ></div>
        
        {/* Middle spinning ring opposite direction */}
        <div 
          className="absolute inset-2 rounded-full border-3 border-transparent border-b-blue-600 border-l-blue-300"
          style={{ animation: 'spinReverse 3s linear infinite' }}
        ></div>
        
        {/* Inner pulse ring */}
        <div 
          className="absolute inset-4 rounded-full border-2 border-blue-500"
          style={{ animation: 'pulse 1.5s ease-in-out infinite' }}
        ></div>
        
        {/* Center growing dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 bg-blue-600 rounded-full" style={{ animation: 'grow 1.5s ease-in-out infinite' }}></div>
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-600">{message}</p>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes grow {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
