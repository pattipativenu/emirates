import { useState, useEffect } from 'react'
import { globalMetrics } from '@/store/globalMetrics'

export function NetworkPerformanceChart() {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const [selectedMetric, setSelectedMetric] = useState<'onTime' | 'delays' | 'cancellations'>('onTime')
  const [metrics, setMetrics] = useState(globalMetrics.getMetrics())
  // Static data - no more jittering!
  const data = [
    { time: '6AM', onTime: 95, delays: 3, cancellations: 2, efficiency: 94 },
    { time: '8AM', onTime: 92, delays: 6, cancellations: 2, efficiency: 91 },
    { time: '10AM', onTime: 88, delays: 8, cancellations: 4, efficiency: 87 },
    { time: '12PM', onTime: 85, delays: 12, cancellations: 3, efficiency: 84 },
    { time: '2PM', onTime: 90, delays: 7, cancellations: 3, efficiency: 89 },
    { time: '4PM', onTime: 87, delays: 10, cancellations: 3, efficiency: 86 },
    { time: '6PM', onTime: 83, delays: 14, cancellations: 3, efficiency: 82 },
    { time: '8PM', onTime: 89, delays: 8, cancellations: 3, efficiency: 88 }
  ]

  // Subscribe to global metrics updates
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      setMetrics(globalMetrics.getMetrics())
    })
    return unsubscribe
  }, [])

  // Use consistent data from global metrics
  const currentOnTime = metrics.onTimePercentage
  const currentDelays = metrics.delayedPercentage
  const currentCancellations = metrics.cancelledPercentage

  const maxValue = 100
  const chartHeight = 200
  const chartWidth = 600

  const getYPosition = (value: number) => {
    return chartHeight - (value / maxValue) * chartHeight
  }

  const createPath = (values: number[]) => {
    return values.map((value, index) => {
      const x = (index / (values.length - 1)) * chartWidth
      const y = getYPosition(value)
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ')
  }

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Network Performance</h2>
            <div className="flex items-center space-x-2 mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-sm text-gray-500">Live • Updated {new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </div>
        
        {/* Live Status Indicator */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-3">
          <div className="text-xs text-gray-500 mb-1">Network Efficiency</div>
          <div className="text-2xl font-bold text-blue-600">{Math.round(metrics.networkEfficiency)}%</div>
          <div className="text-xs text-green-600">+1.5% vs yesterday</div>
        </div>
      </div>

      {/* Interactive Metric Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div 
          className={`p-4 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-105 ${
            selectedMetric === 'onTime' 
              ? 'bg-green-100 border-2 border-green-300 shadow-lg' 
              : 'bg-gray-50 hover:bg-green-50 border border-gray-200'
          }`}
          onClick={() => setSelectedMetric('onTime')}
        >
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-gray-400 rounded-full shadow-lg"></div>
            <div>
              <div className="text-sm font-medium text-gray-600">On-Time Performance</div>
              <div className="text-xl font-bold text-green-600">{currentOnTime}%</div>
              <div className="text-xs text-green-600">+2.1% improvement</div>
            </div>
          </div>
        </div>

        <div 
          className={`p-4 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-105 ${
            selectedMetric === 'delays' 
              ? 'bg-yellow-100 border-2 border-yellow-300 shadow-lg' 
              : 'bg-gray-50 hover:bg-yellow-50 border border-gray-200'
          }`}
          onClick={() => setSelectedMetric('delays')}
        >
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-gray-400 rounded-full shadow-lg"></div>
            <div>
              <div className="text-sm font-medium text-gray-600">Delays</div>
              <div className="text-xl font-bold text-yellow-600">{currentDelays}%</div>
              <div className="text-xs text-red-600">-1.8% reduction</div>
            </div>
          </div>
        </div>

        <div 
          className={`p-4 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-105 ${
            selectedMetric === 'cancellations' 
              ? 'bg-red-100 border-2 border-red-300 shadow-lg' 
              : 'bg-gray-50 hover:bg-red-50 border border-gray-200'
          }`}
          onClick={() => setSelectedMetric('cancellations')}
        >
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-gray-400 rounded-full shadow-lg"></div>
            <div>
              <div className="text-sm font-medium text-gray-600">Cancellations</div>
              <div className="text-xl font-bold text-red-600">{currentCancellations}%</div>
              <div className="text-xs text-green-600">-0.2% improvement</div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-105 hover:bg-blue-100">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-gray-400 rounded-full shadow-lg"></div>
            <div>
              <div className="text-sm font-medium text-gray-600">Active Aircraft</div>
              <div className="text-xl font-bold text-blue-600">{metrics.activeAircraft}</div>
              <div className="text-xs text-blue-600">Live updates</div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Chart Area */}
      <div className="relative bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 border border-gray-100 flex-grow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
          <div className="flex items-center space-x-4">
            <div className="text-xs text-gray-500">Today • 24h view</div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              <span className="text-xs text-gray-600">On-Time</span>
              <div className="w-2 h-2 bg-gray-400 rounded-full ml-3"></div>
              <span className="text-xs text-gray-600">Delays</span>
              <div className="w-2 h-2 bg-gray-400 rounded-full ml-3"></div>
              <span className="text-xs text-gray-600">Cancellations</span>
            </div>
          </div>
        </div>

        {/* Enhanced Stable Tooltip */}
        {hoveredPoint !== null && (
          <div 
            className="absolute z-50 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 pointer-events-none transition-all duration-200"
            style={{
              left: `${tooltipPosition.x}px`,
              top: `${tooltipPosition.y - 10}px`,
              transform: 'translate(-50%, -100%)'
            }}
          >
            <div className="text-sm font-bold text-gray-900 mb-2 text-center">
              {data[hoveredPoint].time}
            </div>
            <div className="space-y-2 text-xs min-w-[140px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-700">On-time</span>
                </div>
                <span className="font-bold text-green-600">{data[hoveredPoint].onTime}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-gray-700">Delays</span>
                </div>
                <span className="font-bold text-yellow-600">{data[hoveredPoint].delays}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-gray-700">Cancelled</span>
                </div>
                <span className="font-bold text-red-600">{data[hoveredPoint].cancellations}%</span>
              </div>
            </div>
            {/* Tooltip arrow */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-200"></div>
          </div>
        )}

        <svg 
          width="100%" 
          height={chartHeight} 
          className="overflow-visible"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Enhanced Grid */}
          <defs>
            <pattern id="grid" width="50" height="25" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 25" fill="none" stroke="#f1f5f9" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Y-axis labels and lines */}
          {[0, 25, 50, 75, 100].map((value) => (
            <g key={value}>
              <line
                x1="0"
                y1={getYPosition(value)}
                x2={chartWidth}
                y2={getYPosition(value)}
                stroke={value === 0 ? "#e2e8f0" : "#f1f5f9"}
                strokeWidth={value === 0 ? "2" : "1"}
                strokeDasharray={value === 0 ? "none" : "2,2"}
              />
              <text
                x="-15"
                y={getYPosition(value) + 4}
                fontSize="11"
                fill="#64748b"
                textAnchor="end"
                fontWeight="500"
              >
                {value}%
              </text>
            </g>
          ))}

          {/* Gradient fills for area charts */}
          <defs>
            <linearGradient id="onTimeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3"/>
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.05"/>
            </linearGradient>
            <linearGradient id="delaysGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3"/>
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.05"/>
            </linearGradient>
          </defs>

          {/* Area fills */}
          <path
            d={`${createPath(data.map(d => d.onTime))} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`}
            fill="url(#onTimeGradient)"
          />

          {/* Main trend lines */}
          <path
            d={createPath(data.map(d => d.onTime))}
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            className="drop-shadow-sm"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(16, 185, 129, 0.2))' }}
          />

          <path
            d={createPath(data.map(d => d.delays))}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
            className="drop-shadow-sm"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(245, 158, 11, 0.2))' }}
          />

          <path
            d={createPath(data.map(d => d.cancellations))}
            fill="none"
            stroke="#ef4444"
            strokeWidth="3"
            className="drop-shadow-sm"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(239, 68, 68, 0.2))' }}
          />

          {/* Interactive data points */}
          {data.map((point, index) => {
            const x = (index / (data.length - 1)) * chartWidth
            return (
              <g key={index}>
                {/* On-time point */}
                <circle
                  cx={x}
                  cy={getYPosition(point.onTime)}
                  r={hoveredPoint === index ? "8" : "5"}
                  fill="#10b981"
                  stroke="white"
                  strokeWidth="2"
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={(e) => {
                    setHoveredPoint(index)
                    const rect = e.currentTarget.getBoundingClientRect()
                    const container = e.currentTarget.closest('.relative')?.getBoundingClientRect()
                    if (container) {
                      setTooltipPosition({
                        x: rect.left - container.left + rect.width / 2,
                        y: rect.top - container.top
                      })
                    }
                  }}
                  onMouseLeave={() => setHoveredPoint(null)}
                  style={{ filter: 'drop-shadow(0 2px 8px rgba(16, 185, 129, 0.4))' }}
                />
                
                {/* Delays point */}
                <circle
                  cx={x}
                  cy={getYPosition(point.delays)}
                  r={hoveredPoint === index ? "8" : "5"}
                  fill="#f59e0b"
                  stroke="white"
                  strokeWidth="2"
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={(e) => {
                    setHoveredPoint(index)
                    const rect = e.currentTarget.getBoundingClientRect()
                    const container = e.currentTarget.closest('.relative')?.getBoundingClientRect()
                    if (container) {
                      setTooltipPosition({
                        x: rect.left - container.left + rect.width / 2,
                        y: rect.top - container.top
                      })
                    }
                  }}
                  onMouseLeave={() => setHoveredPoint(null)}
                  style={{ filter: 'drop-shadow(0 2px 8px rgba(245, 158, 11, 0.4))' }}
                />
                
                {/* Cancellations point */}
                <circle
                  cx={x}
                  cy={getYPosition(point.cancellations)}
                  r={hoveredPoint === index ? "8" : "5"}
                  fill="#ef4444"
                  stroke="white"
                  strokeWidth="2"
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={(e) => {
                    setHoveredPoint(index)
                    const rect = e.currentTarget.getBoundingClientRect()
                    const container = e.currentTarget.closest('.relative')?.getBoundingClientRect()
                    if (container) {
                      setTooltipPosition({
                        x: rect.left - container.left + rect.width / 2,
                        y: rect.top - container.top
                      })
                    }
                  }}
                  onMouseLeave={() => setHoveredPoint(null)}
                  style={{ filter: 'drop-shadow(0 2px 8px rgba(239, 68, 68, 0.4))' }}
                />


              </g>
            )
          })}
        </svg>

        {/* Enhanced X-axis */}
        <div className="flex justify-between mt-6 px-2">
          {data.map((point, index) => (
            <div key={index} className="text-center">
              <div className="text-sm font-medium text-gray-700">{point.time}</div>
              <div className="text-xs text-gray-500 mt-1">
                {index === 0 && 'Morning'}
                {index === 3 && 'Midday'}
                {index === 6 && 'Evening'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}