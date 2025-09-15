import React from 'react'
import { timelinePreviewData, currentStatusData } from '@/data/simulationData'

export const TimelinePreview = React.memo(() => {
  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: 'bg-blue-50 text-blue-900 border-blue-200',
      green: 'bg-green-50 text-green-900 border-green-200',
      yellow: 'bg-yellow-50 text-yellow-900 border-yellow-200',
      gray: 'bg-gray-50 text-gray-900 border-gray-200'
    }
    return colorMap[color as keyof typeof colorMap] || colorMap.gray
  }

  const getDotColor = (color: string) => {
    const colorMap = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      gray: 'bg-gray-500'
    }
    return colorMap[color as keyof typeof colorMap] || colorMap.gray
  }

  const getStatusColor = (color: string) => {
    const colorMap = {
      green: 'text-green-600',
      blue: 'text-blue-600',
      orange: 'text-orange-600'
    }
    return colorMap[color as keyof typeof colorMap] || 'text-gray-600'
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline Preview</h3>
        <div className="space-y-4">
          {timelinePreviewData.map((item, index) => (
            <div key={index} className={`flex items-center justify-between p-3 rounded-xl border ${getColorClasses(item.color)}`}>
              <div>
                <div className="text-sm font-medium">{item.time} - {item.label}</div>
                <div className="text-xs opacity-75">{item.description}</div>
              </div>
              <div className={`w-2 h-2 rounded-full ${getDotColor(item.color)}`}></div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Status</h3>
        <div className="space-y-3">
          {currentStatusData.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{item.label}</span>
              <span className={`text-sm font-medium ${getStatusColor(item.color)}`}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})