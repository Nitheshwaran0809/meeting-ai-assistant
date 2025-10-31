import React, { useState } from 'react'
import { Routes, Route, Link, useLocation, BrowserRouter } from 'react-router-dom'

// Import icons one by one to identify issues
import { Mic, Waveform, History, Sparkles, Menu, X } from 'lucide-react'

// Simple components first
function UploadPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
            Transform Audio
          </span>
          <br />
          <span className="text-white">Into Intelligence</span>
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
          Upload your audio files to get AI-powered transcriptions and summaries.
        </p>
      </div>
      
      <div className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 mb-8 shadow-2xl">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Mic className="h-10 w-10 text-cyan-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Upload Audio File</h3>
          <p className="text-gray-400 mb-6">
            Drag and drop your audio file here or click to browse
          </p>
          <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/25">
            Choose File
          </button>
        </div>
      </div>
    </div>
  )
}

function MeetingsListPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
            Audio Library
          </span>
        </h1>
        <p className="text-xl text-gray-300 mb-8">
          Your processed audio files
        </p>
      </div>
      
      <div className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-12 text-center">
        <div className="w-20 h-20 bg-gradient-to-r from-gray-500/20 to-gray-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <History className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-3">No Audio Files Found</h3>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Start building your audio library by uploading your first file.
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/25"
        >
          Upload First Audio
        </Link>
      </div>
    </div>
  )
}

function AppContent() {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation Header */}
      <nav className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Waveform className="h-10 w-10 text-cyan-400" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    AudioAnalyzer Pro
                  </h1>
                  <p className="text-xs text-gray-400">AI-Powered Audio Intelligence</p>
                </div>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              <Link
                to="/"
                className={`flex items-center px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  location.pathname === '/'
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/30 shadow-lg shadow-cyan-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/20'
                }`}
              >
                <Mic className="h-4 w-4 mr-2" />
                Record & Upload
              </Link>
              
              <Link
                to="/meetings"
                className={`flex items-center px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  location.pathname === '/meetings'
                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border border-purple-500/30 shadow-lg shadow-purple-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/20'
                }`}
              >
                <History className="h-4 w-4 mr-2" />
                Audio Library
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/'
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Mic className="h-4 w-4 mr-3" />
                Record & Upload
              </Link>
              
              <Link
                to="/meetings"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/meetings'
                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border border-purple-500/30'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <History className="h-4 w-4 mr-3" />
                Audio Library
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-cyan-400/20 to-blue-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-purple-400/20 to-pink-600/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<UploadPage />} />
          <Route path="/meetings" element={<MeetingsListPage />} />
        </Routes>
      </main>

      {/* Floating Action Elements */}
      <div className="fixed bottom-8 right-8 z-50">
        <div className="flex flex-col space-y-3">
          <div className="group relative">
            <button className="w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/40 transition-all duration-300 flex items-center justify-center hover:scale-110">
              <Sparkles className="h-6 w-6 text-white" />
            </button>
            <div className="absolute right-16 top-1/2 transform -translate-y-1/2 bg-black/80 text-white text-sm px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              AI Assistant
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function App() {
  console.log("AudioAnalyzer Pro - App loaded successfully")
  
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
