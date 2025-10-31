import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle, Clock } from 'lucide-react'
import ProgressIndicator from '../components/ProgressIndicator'
import LoadingSpinner from '../components/LoadingSpinner'
import { getMeetingStatus } from '../utils/api'

const StatusPage = () => {
  const { meetingId } = useParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!meetingId) {
      navigate('/')
      return
    }

    const pollStatus = async () => {
      try {
        const statusData = await getMeetingStatus(meetingId)
        setStatus(statusData)
        setError('')

        // Redirect to results page when completed
        if (statusData.status === 'completed') {
          setTimeout(() => {
            navigate(`/results/${meetingId}`)
          }, 2000) // Wait 2 seconds to show completion
        }
      } catch (err) {
        setError(err.message || 'Failed to get status')
      } finally {
        setLoading(false)
      }
    }

    // Initial poll
    pollStatus()

    // Set up polling interval (every 2 seconds)
    const interval = setInterval(pollStatus, 2000)

    // Cleanup interval on unmount
    return () => clearInterval(interval)
  }, [meetingId, navigate])

  const getStatusIcon = () => {
    if (!status) return null

    switch (status.status) {
      case 'completed':
        return <CheckCircle className="h-8 w-8 text-green-500" />
      case 'failed':
        return <AlertCircle className="h-8 w-8 text-red-500" />
      default:
        return <Clock className="h-8 w-8 text-primary-600" />
    }
  }

  const getStatusMessage = () => {
    if (!status) return 'Loading...'

    switch (status.status) {
      case 'pending':
        return 'Your file is in the queue for processing'
      case 'transcribing':
        return 'Converting speech to text using AI'
      case 'summarizing':
        return 'Generating intelligent summary and action items'
      case 'completed':
        return 'Processing completed successfully! Redirecting to results...'
      case 'failed':
        return status.error_message || 'Processing failed'
      default:
        return 'Processing your meeting recording'
    }
  }

  const getCurrentStep = () => {
    if (!status) return 'upload'

    switch (status.status) {
      case 'pending':
        return 'upload'
      case 'transcribing':
        return 'transcribe'
      case 'summarizing':
        return 'summarize'
      case 'completed':
        return 'done'
      case 'failed':
        return 'transcribe' // Show where it failed
      default:
        return 'upload'
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <LoadingSpinner size="xl" text="Loading status..." />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          {getStatusIcon()}
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Processing Your Meeting
        </h1>
        <p className="text-lg text-gray-600">
          {status?.filename || 'Your file'}
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="card p-8 mb-6">
        <ProgressIndicator 
          currentStep={getCurrentStep()}
          status={status?.status}
        />
        
        <div className="mt-8 text-center">
          <div className="mb-4">
            <div className="text-2xl font-bold text-gray-900 mb-2">
              {status?.progress_percentage || 0}%
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${
                  status?.status === 'failed' ? 'bg-red-500' : 'bg-primary-600'
                }`}
                style={{ width: `${status?.progress_percentage || 0}%` }}
              />
            </div>
          </div>
          
          <p className="text-lg text-gray-700 mb-2">
            {getStatusMessage()}
          </p>
          
          {status?.current_step && (
            <p className="text-sm text-gray-500">
              Current step: {status.current_step}
            </p>
          )}
        </div>
      </div>

      {/* Error Details */}
      {status?.status === 'failed' && status?.error_message && (
        <div className="card p-6 mb-6 border-red-200 bg-red-50">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-red-800 mb-1">Processing Failed</h3>
              <p className="text-red-700 text-sm">{status.error_message}</p>
            </div>
          </div>
          
          <div className="mt-4">
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              Try Another File
            </button>
          </div>
        </div>
      )}

      {/* Success Message */}
      {status?.status === 'completed' && (
        <div className="card p-6 border-green-200 bg-green-50">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <h3 className="font-medium text-green-800 mb-1">Processing Complete!</h3>
              <p className="text-green-700 text-sm">
                Your meeting has been transcribed and summarized. You'll be redirected to the results page shortly.
              </p>
            </div>
          </div>
          
          <div className="mt-4">
            <button
              onClick={() => navigate(`/results/${meetingId}`)}
              className="btn-primary"
            >
              View Results Now
            </button>
          </div>
        </div>
      )}

      {/* Processing Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-3">What's Happening?</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3 flex-shrink-0" />
              <div>
                <strong>Transcription:</strong> Converting your audio to text using advanced speech recognition
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3 flex-shrink-0" />
              <div>
                <strong>AI Analysis:</strong> Generating summary, key points, and action items
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-3">Processing Time</h3>
          <p className="text-sm text-gray-600 mb-3">
            Processing time depends on file length and complexity. Typical times:
          </p>
          <div className="space-y-2 text-sm text-gray-600">
            <div>• 10-minute meeting: ~2-3 minutes</div>
            <div>• 30-minute meeting: ~5-7 minutes</div>
            <div>• 60-minute meeting: ~10-15 minutes</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StatusPage
