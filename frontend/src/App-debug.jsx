import React from 'react'

function App() {
  console.log("App component loaded successfully")
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            AudioAnalyzer Pro
          </h1>
          <p className="text-gray-300">
            Debug Mode - App is loading successfully!
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
