import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FileText, Download, ArrowLeft, Clock, Users, CheckSquare, AlertTriangle } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { getTranscript, getSummary, downloadTranscript } from '../utils/api'

const ResultsPage = () => {
  const { meetingId } = useParams()
  const [activeTab, setActiveTab] = useState('summary')
  const [transcript, setTranscript] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [transcriptData, summaryData] = await Promise.all([
          getTranscript(meetingId),
          getSummary(meetingId)
        ])
        
        setTranscript(transcriptData)
        setSummary(summaryData)
      } catch (err) {
        setError(err.message || 'Failed to load results')
      } finally {
        setLoading(false)
      }
    }

    if (meetingId) {
      fetchData()
    }
  }, [meetingId])

  const handleDownloadTranscript = async () => {
    try {
      await downloadTranscript(meetingId)
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <LoadingSpinner size="xl" text="Loading results..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Results</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/" className="btn-primary">
          Back to Upload
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link 
            to="/meetings"
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Meetings
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Meeting Results
          </h1>
          <p className="text-gray-600 mt-1">
            {summary?.filename || transcript?.filename}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownloadTranscript}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Download Transcript</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      {(transcript || summary) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card p-4">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Processed</p>
                <p className="font-semibold">
                  {formatDate(summary?.created_at || transcript?.created_at)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="card p-4">
            <div className="flex items-center">
              <FileText className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Word Count</p>
                <p className="font-semibold">{transcript?.word_count || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="card p-4">
            <div className="flex items-center">
              <CheckSquare className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Action Items</p>
                <p className="font-semibold">{summary?.action_items?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('summary')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'summary'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Summary
          </button>
          <button
            onClick={() => setActiveTab('transcript')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'transcript'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Full Transcript
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'summary' && summary && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Meeting Summary</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {summary.summary_text}
              </p>
            </div>
          </div>

          {/* Key Points */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Key Points</h2>
            <div className="space-y-3">
              {summary.key_points?.map((point, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3 flex-shrink-0" />
                  <p className="text-gray-700">{point}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Items */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Action Items</h2>
            <div className="space-y-4">
              {summary.action_items?.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{item.task}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          <span>{item.assignee || 'Unassigned'}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(item.priority)}`}>
                      {item.priority || 'Medium'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transcript' && transcript && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Full Transcript</h2>
            <span className="text-sm text-gray-500">
              {transcript.word_count} words
            </span>
          </div>
          <div className="prose max-w-none">
            <div className="bg-gray-50 rounded-lg p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap">
              {transcript.transcript_text}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ResultsPage