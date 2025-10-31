import { Loader2 } from 'lucide-react'

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <Loader2 className={`${sizeClasses[size]} animate-spin text-cyan-400`} />
        <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-pulse"></div>
      </div>
      {text && (
        <span className="text-gray-300 text-center font-medium">
          {text}
        </span>
      )}
    </div>
  )
}

export default LoadingSpinner