import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X, AlertCircle, Cloud, Zap } from 'lucide-react'

const FileUpload = ({ onFileSelect, isUploading = false }) => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [error, setError] = useState('')

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    console.log('Files dropped:', { acceptedFiles, rejectedFiles })
    setError('')
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0]
      console.error('File rejected:', rejection)
      if (rejection.errors.some(e => e.code === 'file-too-large')) {
        setError('File is too large. Maximum size is 500MB.')
      } else if (rejection.errors.some(e => e.code === 'file-invalid-type')) {
        setError('Invalid file type. Please select an audio or video file.')
      } else {
        setError('File upload failed. Please try again.')
      }
      return
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      console.log('File accepted:', file.name, file.size, file.type)
      setSelectedFile(file)
      onFileSelect(file)
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a'],
      'video/*': ['.mp4']
    },
    maxSize: 500 * 1024 * 1024, // 500MB
    multiple: false,
    disabled: isUploading
  })

  const removeFile = () => {
    console.log('Removing file')
    setSelectedFile(null)
    setError('')
    onFileSelect(null)
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
            isDragActive
              ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/25'
              : 'border-white/20 hover:border-cyan-400/50 bg-white/5 hover:bg-white/10'
          } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''} backdrop-blur-sm`}
        >
          <input {...getInputProps()} />
          
          {/* Animated Background */}
          <div className="absolute inset-0 rounded-2xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-600/5"></div>
            {isDragActive && (
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-blue-600/20 animate-pulse"></div>
            )}
          </div>
          
          <div className="relative z-10">
            {isDragActive ? (
              <div className="animate-bounce">
                <Cloud className="mx-auto h-16 w-16 text-cyan-400 mb-4" />
                <p className="text-xl text-cyan-300 font-semibold">Drop your file here!</p>
                <p className="text-sm text-gray-400 mt-2">Release to upload</p>
              </div>
            ) : (
              <div>
                <div className="relative mb-6">
                  <Upload className="mx-auto h-16 w-16 text-gray-400 mb-2" />
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
                    <Zap className="h-3 w-3 text-white" />
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold text-white mb-3">
                  Drop your audio file here
                </h3>
                <p className="text-gray-300 mb-4">
                  or click to browse from your device
                </p>
                
                <div className="inline-flex items-center px-4 py-2 bg-white/10 rounded-lg border border-white/20 text-sm text-gray-300 mb-4">
                  <File className="h-4 w-4 mr-2" />
                  MP3, MP4, WAV, M4A • Max 500MB
                </div>
                
                <div className="flex justify-center space-x-4 text-xs text-gray-500">
                  <span>• Secure upload</span>
                  <span>• AI processing</span>
                  <span>• Instant results</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500/20 to-emerald-600/20 rounded-xl flex items-center justify-center mr-4">
                <File className="h-6 w-6 text-green-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-lg">{selectedFile.name}</p>
                <p className="text-sm text-gray-400">
                  {formatFileSize(selectedFile.size)} • Ready to process
                </p>
              </div>
            </div>
            
            {!isUploading && (
              <button
                onClick={removeFile}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors group"
              >
                <X className="h-5 w-5 text-gray-400 group-hover:text-red-400" />
              </button>
            )}
          </div>
          
          {/* File Preview Bar */}
          <div className="mt-4 flex items-center space-x-2 text-xs text-gray-400">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>File validated and ready</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center p-4 bg-red-500/20 border border-red-500/30 rounded-xl backdrop-blur-sm">
          <AlertCircle className="h-5 w-5 text-red-400 mr-3 flex-shrink-0" />
          <span className="text-sm text-red-300">{error}</span>
        </div>
      )}
    </div>
  )
}

export default FileUpload