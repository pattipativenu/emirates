import { useState, useEffect } from 'react'
import { Heart } from 'lucide-react'

interface HeartRateData {
  timestamp: Date
  rate: number
}

interface HeartRateMonitorProps {
  currentHeartRate: number
  liveHeartRate?: number
  historicalData?: HeartRateData[]
  alertThresholds?: { min: number; max: number }
  showHistory?: boolean
}

export function HeartRateMonitor({
  currentHeartRate,
  liveHeartRate,
  historicalData = [],
  alertThresholds = { min: 60, max: 100 },
  showHistory = false,
}: HeartRateMonitorProps) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [displayRate, setDisplayRate] = useState(currentHeartRate)

  // Use live heart rate if available, otherwise use current
  const activeRate = liveHeartRate || currentHeartRate

  useEffect(() => {
    if (activeRate !== displayRate) {
      setIsAnimating(true)
      setDisplayRate(activeRate)

      const timer = setTimeout(() => {
        setIsAnimating(false)
      }, 300)

      return () => clearTimeout(timer)
    }
  }, [activeRate, displayRate])

  const getHeartRateStatus = (rate: number) => {
    if (rate === 0) return { status: 'unknown', color: 'text-gray-500', bgColor: 'bg-gray-100' }
    if (rate < alertThresholds.min) return { status: 'low', color: 'text-blue-600', bgColor: 'bg-blue-100' }
    if (rate > alertThresholds.max) return { status: 'high', color: 'text-red-600', bgColor: 'bg-red-100' }
    return { status: 'normal', color: 'text-green-600', bgColor: 'bg-green-100' }
  }

  const heartRateStatus = getHeartRateStatus(displayRate)

  const getStatusText = (status: string) => {
    switch (status) {
      case 'low': return 'Below Normal'
      case 'high': return 'Above Normal'
      case 'normal': return 'Normal Range'
      case 'unknown': return 'No Data'
      default: return 'Unknown'
    }
  }

  // Simple chart for historical data
  const renderMiniChart = () => {
    if (!showHistory || historicalData.length === 0) return null

    const maxRate = Math.max(...historicalData.map(d => d.rate))
    const minRate = Math.min(...historicalData.map(d => d.rate))
    const range = maxRate - minRate || 1

    return (
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Trend</h4>
        <div className="h-16 flex items-end space-x-1">
          {historicalData.slice(-20).map((data, index) => {
            const height = ((data.rate - minRate) / range) * 100
            return (
              <div
                key={index}
                className="flex-1 bg-blue-300 rounded-t"
                style={{ height: `${Math.max(height, 5)}%` }}
                title={`${data.rate} bpm at ${data.timestamp.toLocaleTimeString()}`}
              />
            )
          })}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{historicalData[0]?.timestamp.toLocaleTimeString()}</span>
          <span>{historicalData[historicalData.length - 1]?.timestamp.toLocaleTimeString()}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Heart Rate Monitor</h3>
        {liveHeartRate && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-500">Live</span>
          </div>
        )}
      </div>

      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Heart
            className={`w-12 h-12 ${heartRateStatus.color} ${isAnimating ? 'animate-pulse' : ''}`}
            fill="currentColor"
          />
        </div>

        <div className="mb-2">
          <span className={`text-4xl font-bold ${heartRateStatus.color}`}>
            {displayRate === 0 ? '--' : displayRate}
          </span>
          <span className="text-lg text-gray-500 ml-2">bpm</span>
        </div>

        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${heartRateStatus.bgColor} ${heartRateStatus.color}`}>
          {getStatusText(heartRateStatus.status)}
        </div>

        {displayRate > 0 && (
          <div className="mt-4 text-sm text-gray-600">
            <div className="flex justify-between items-center">
              <span>Normal Range:</span>
              <span>{alertThresholds.min} - {alertThresholds.max} bpm</span>
            </div>
          </div>
        )}
      </div>

      {/* Alert indicators */}
      {displayRate > 0 && (
        <div className="mt-4 space-y-2">
          {displayRate < alertThresholds.min && (
            <div className="flex items-center space-x-2 text-blue-600 bg-blue-50 p-2 rounded">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">Heart rate below normal range</span>
            </div>
          )}

          {displayRate > alertThresholds.max && (
            <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-2 rounded">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">Heart rate above normal range</span>
            </div>
          )}
        </div>
      )}

      {renderMiniChart()}

      <div className="mt-4 text-xs text-gray-500 text-center">
        Last updated: {new Date().toLocaleTimeString()}
      </div>
    </div>
  )
}