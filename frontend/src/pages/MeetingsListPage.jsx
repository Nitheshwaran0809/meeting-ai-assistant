import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, FileAudio, Clock, CheckCircle, AlertCircle, Loader2, Eye, Filter, Calendar, Zap, Play } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { getMeetings } from '../utils/api'

const MeetingsListPage = () => {
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const itemsPerPage = 10

  useEffect(() => {
    fetchMeetings()
  }, [currentPage, searchTerm])

  const fetchMeetings = async () => {
    try {
      setLoading(true)
      const data = await getMeetings(currentPage, itemsPerPage, searchTerm)
      setMeetings(data.meetings)
      setTotalPages(data.total_pages)
      setTotalCount(data.total_count)
    } catch (err) {
      setError(err.message || 'Failed to load meetings')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchMeetings()
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-400" />
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-400" />
      case 'pending':
      case 'transcribing':
      case 'summarizing':
        return <Loader2 className="h-5 w-5 text-cyan-400 animate-spin" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending'
      case 'transcribing':
        return 'Transcribing'
      case 'summarizing':
        return 'Summarizing'
      case 'completed':
        return 'Completed'
      case 'failed':
        return 'Failed'
      default:
        return 'Unknown'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-300 bg-green-500/20 border-green-500/30'
      case 'failed':
        return 'text-red-300 bg-red-500/20 border-red-500/30'
      case 'pending':
      case 'transcribing':
      case 'summarizing':
        return 'text-cyan-300 bg-cyan-500/20 border-cyan-500/30'
      default:
        return 'text-gray-300 bg-gray-500/20 border-gray-500/30'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading && meetings.length === 0) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <div className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-12">
          <LoadingSpinner size="xl" text="Loading your audio library..." />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500/20 to-pink-600/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-purple-500/30">
              <FileAudio className="h-8 w-8 text-purple-400" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-white">{totalCount}</span>
            </div>
          </div>
        </div>
        
        <h1 className="text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
            Audio Library
          </span>
        </h1>
        
        <p className="text-xl text-gray-300 mb-8">
          {totalCount} audio file{totalCount !== 1 ? 's' : ''} processed with AI intelligence
        </p>
        
        <Link 
          to="/" 
          className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/40 hover:scale-105"
        >
          <Zap className="h-5 w-5 mr-2" />
          Process New Audio
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <form onSubmit={handleSearch} className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search your audio files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                />
              </div>
              <button 
                type="submit" 
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all duration-300 flex items-center space-x-2 shadow-lg shadow-cyan-500/25"
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
            </form>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="flex items-center px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-gray-300 hover:text-white transition-all">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </button>
            <button className="flex items-center px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-gray-300 hover:text-white transition-all">
              <Calendar className="h-4 w-4 mr-2" />
              Date
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/20 backdrop-blur-lg border border-red-500/30 rounded-2xl p-4 mb-6">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      )}

      {/* Meetings List */}
      {meetings.length === 0 && !loading ? (
        <div className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-gray-500/20 to-gray-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileAudio className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">No Audio Files Found</h3>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            {searchTerm ? 'No files match your search criteria. Try adjusting your search terms.' : 'Start building your audio library by uploading your first file.'}
          </p>
          <Link 
            to="/" 
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/40 hover:scale-105"
          >
            <Zap className="h-4 w-4 mr-2" />
            Upload First Audio
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {meetings.map((meeting) => (
            <div key={meeting.id} className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 hover:bg-white/10 transition-all duration-300 group">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6 flex-1">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <FileAudio className="h-7 w-7 text-cyan-400" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-semibold text-white truncate mb-2 group-hover:text-cyan-300 transition-colors">
                      {meeting.filename}
                    </h3>
                    
                    <div className="flex flex-wrap items-center gap-4 mb-3">
                      <div className="flex items-center space-x-2 text-gray-400">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">
                          {formatDate(meeting.upload_date)}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(meeting.status)}
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(meeting.status)}`}>
                          {getStatusText(meeting.status)}
                        </span>
                      </div>
                    </div>
                    
                    {meeting.error_message && (
                      <div className="flex items-center space-x-2 text-red-400 text-sm bg-red-500/20 border border-red-500/30 rounded-lg px-3 py-2 mt-2">
                        <AlertCircle className="h-4 w-4 flex-shrink-0" />
                        <span>Error: {meeting.error_message}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {meeting.status === 'completed' && (
                    <Link
                      to={`/results/${meeting.id}`}
                      className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-500/20 to-emerald-600/20 hover:from-green-500/30 hover:to-emerald-600/30 border border-green-500/30 text-green-300 hover:text-green-200 rounded-xl transition-all duration-300 font-medium"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Results</span>
                    </Link>
                  )}
                  
                  {(meeting.status === 'pending' || meeting.status === 'transcribing' || meeting.status === 'summarizing') && (
                    <Link
                      to={`/status/${meeting.id}`}
                      className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 hover:from-cyan-500/30 hover:to-blue-600/30 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 rounded-xl transition-all duration-300 font-medium"
                    >
                      <Play className="h-4 w-4" />
                      <span>View Progress</span>
                    </Link>
                  )}
                  
                  {meeting.status === 'failed' && (
                    <Link
                      to="/"
                      className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500/20 to-pink-600/20 hover:from-red-500/30 hover:to-pink-600/30 border border-red-500/30 text-red-300 hover:text-red-200 rounded-xl transition-all duration-300 font-medium"
                    >
                      <Zap className="h-4 w-4" />
                      <span>Try Again</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 mt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-400">
              Showing <span className="text-cyan-400 font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to <span className="text-cyan-400 font-medium">{Math.min(currentPage * itemsPerPage, totalCount)}</span> of <span className="text-cyan-400 font-medium">{totalCount}</span> files
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-gray-300 hover:text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Previous
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 text-sm font-medium rounded-xl transition-all ${
                        currentPage === page
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                          : 'text-gray-300 hover:text-white hover:bg-white/10 border border-white/20'
                      }`}
                    >
                      {page}
                    </button>
                  )
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-gray-300 hover:text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MeetingsListPage
