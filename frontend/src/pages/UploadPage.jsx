import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Mic, FileAudio, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { uploadFile } from '../utils/api'

const UploadPage = () => {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (file) {
      setSelectedFile(file)
      setError('')
      setSuccess(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file) {
      setSelectedFile(file)
      setError('')
      setSuccess(false)
    }
  }

  const handleDragOver = (event) => {
    event.preventDefault()
  }

  const removeFile = () => {
    setSelectedFile(null)
    setError('')
    setSuccess(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first')
      return
    }

    try {
      setUploading(true)
      setError('')
      setUploadProgress(0)

      const result = await uploadFile(selectedFile, (progress) => {
        setUploadProgress(progress)
      })

      setSuccess(true)
      setUploadProgress(100)

      // Redirect to status page after 1 second
      setTimeout(() => {
        navigate(`/status/${result.meeting_id}`)
      }, 1000)

    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.')
      setUploading(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-cyan-500/30">
            <FileAudio className="h-10 w-10 text-cyan-400" />
          </div>
        </div>
        
        <h1 className="text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
            Upload Your Audio
          </span>
        </h1>
        
        <p className="text-xl text-gray-300 mb-2">
          Transform meetings into actionable insights with AI
        </p>
        <p className="text-sm text-gray-400">
          Supports MP3, MP4, WAV, M4A • Max 500MB
        </p>
      </div>

      {/* Upload Area */}
      <div className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 mb-6">
        {!selectedFile ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-cyan-500/30 rounded-2xl p-12 text-center hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all duration-300 cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Upload className="h-8 w-8 text-cyan-400" />
              </div>
              
              <div>
                <p className="text-lg font-semibold text-white mb-1">
                  Drop your audio file here
                </p>
                <p className="text-sm text-gray-400">
                  or click to browse
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-xs text-gray-500">
                <span className="px-3 py-1 bg-white/10 rounded-full">.mp3</span>
                <span className="px-3 py-1 bg-white/10 rounded-full">.mp4</span>
                <span className="px-3 py-1 bg-white/10 rounded-full">.wav</span>
                <span className="px-3 py-1 bg-white/10 rounded-full">.m4a</span>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.mp4,.wav,.m4a"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-cyan-500/10 to-blue-600/10 rounded-2xl p-6 border border-cyan-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center">
                    <FileAudio className="h-6 w-6 text-cyan-400" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-sm text-gray-400">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>

                {!uploading && (
                  <button
                    onClick={removeFile}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-400 hover:text-white" />
                  </button>
                )}
              </div>

              {uploading && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-cyan-300">Uploading...</span>
                    <span className="text-sm text-cyan-300">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {!uploading && !success && (
              <button
                onClick={handleUpload}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/40 hover:scale-105 flex items-center justify-center space-x-2"
              >
                <Upload className="h-5 w-5" />
                <span>Start AI Processing</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-500/20 backdrop-blur-lg border border-green-500/30 rounded-2xl p-6 mb-6 animate-fade-in">
          <div className="flex items-center">
            <CheckCircle className="h-6 w-6 text-green-400 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-green-300">Upload Successful!</h3>
              <p className="text-green-400 text-sm">Redirecting to processing status...</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/20 backdrop-blur-lg border border-red-500/30 rounded-2xl p-6 mb-6">
          <div className="flex items-center">
            <AlertCircle className="h-6 w-6 text-red-400 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-red-300">Upload Failed</h3>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 hover:bg-white/10 transition-all duration-300">
          <div className="w-12 h-12 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center mb-4">
            <Mic className="h-6 w-6 text-cyan-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">AI Transcription</h3>
          <p className="text-sm text-gray-400">
            Advanced speech-to-text powered by Whisper AI
          </p>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 hover:bg-white/10 transition-all duration-300">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500/20 to-pink-600/20 rounded-xl flex items-center justify-center mb-4">
            <FileAudio className="h-6 w-6 text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Smart Summary</h3>
          <p className="text-sm text-gray-400">
            Extract key points and action items automatically
          </p>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 hover:bg-white/10 transition-all duration-300">
          <div className="w-12 h-12 bg-gradient-to-r from-green-500/20 to-emerald-600/20 rounded-xl flex items-center justify-center mb-4">
            <CheckCircle className="h-6 w-6 text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Fast Processing</h3>
          <p className="text-sm text-gray-400">
            Get results in minutes with real-time progress tracking
          </p>
        </div>
      </div>
    </div>
  )
}

export default UploadPage