import { useState, useEffect } from 'react'
import { globalMetrics } from '@/store/globalMetrics'

export function TodaysSummary() {
  const [selectedTab, setSelectedTab] = useState<'operations' | 'health'>('operations')
  const [metrics, setMetrics] = useState(globalMetrics.getMetrics())
  const [additionalMetrics] = useState({
    criticalAlerts: 2,
    warningAlerts: 8,
    systemStatus: 'Stable'
  })

  // Subscribe to global metrics updates
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      setMetrics(globalMetrics.getMetrics())
    })
    return unsubscribe
  }, [])

  const healthScore = metrics.healthScore
  const circumference = 2 * Math.PI * 45
  const strokeDasharray = `${(healthScore / 100) * circumference} ${circumference}`

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Today's Summary</h3>
          <div className="flex items-center space-x-2 mt-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <p className="text-sm text-gray-500">Live • {new Date().toLocaleDateString()}</p>
          </div>
        </div>
        
        {/* Tab Selector */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedTab('operations')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              selectedTab === 'operations' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Operations
          </button>
          <button
            onClick={() => setSelectedTab('health')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              selectedTab === 'health' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Health
          </button>
        </div>
      </div>

      {selectedTab === 'operations' ? (
        /* Operations View */
        <div className="space-y-6 flex-grow">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-blue-600 font-medium">Total Flights</div>
                  <div className="text-2xl font-bold text-blue-900">{metrics.totalFlights}</div>
                  <div className="text-xs text-blue-600">Daily operations</div>
                </div>
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-orange-600 font-medium">Active Aircraft</div>
                  <div className="text-2xl font-bold text-orange-900">{metrics.activeAircraft}</div>
                  <div className="text-xs text-orange-600">Currently flying</div>
                </div>
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Delayed Routes Focus */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Delayed Routes</h4>
            
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Total Delayed Flights</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-red-700">{metrics.delayedFlights}</div>
                <div className="text-xs text-red-600">{metrics.delayedPercentage}% of total</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Most Delayed Route</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-yellow-700">{metrics.topDelayedRoute}</div>
                <div className="text-xs text-yellow-600">Avg +{Math.round(metrics.avgTurnaround + 15)}min delay</div>
              </div>
            </div>
          </div>

          {/* Route Performance */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-sm text-green-600 font-medium">Top Route</div>
              <div className="text-lg font-bold text-green-900">{metrics.topRoute}</div>
              <div className="text-xs text-green-600">{Math.round(metrics.totalFlights * 0.12)} flights</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-600 font-medium">Avg Turnaround</div>
              <div className="text-lg font-bold text-blue-900">{Math.round(metrics.avgTurnaround)}min</div>
              <div className="text-xs text-blue-600">Live updates</div>
            </div>
          </div>
        </div>
      ) : (
        /* Health View */
        <div className="space-y-6 flex-grow">
          {/* Health Score Circle */}
          <div className="flex justify-center">
            <div className="relative cursor-pointer transition-transform duration-300 hover:scale-105">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  stroke="#f1f5f9" 
                  strokeWidth="8" 
                  fill="none" 
                />
                
                {/* Progress circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke={healthScore >= 85 ? "#10b981" : healthScore >= 70 ? "#f59e0b" : "#ef4444"}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={strokeDasharray}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                  style={{
                    filter: `drop-shadow(0 0 8px ${
                      healthScore >= 85 ? 'rgba(16, 185, 129, 0.3)' : 
                      healthScore >= 70 ? 'rgba(245, 158, 11, 0.3)' : 
                      'rgba(239, 68, 68, 0.3)'
                    })`
                  }}
                />
              </svg>
              
              {/* Center content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-gray-900">
                  {Math.round(healthScore)}
                </span>
                <span className="text-sm text-gray-500">Health Score</span>
                <div className={`text-xs font-medium mt-1 ${
                  healthScore >= 85 ? 'text-green-600' : 
                  healthScore >= 70 ? 'text-yellow-600' : 
                  'text-red-600'
                }`}>
                  {healthScore >= 85 ? 'Excellent' : healthScore >= 70 ? 'Good' : 'Needs Attention'}
                </div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-700">System Status</h4>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Overall System</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-700">{additionalMetrics.systemStatus}</div>
                <div className="text-xs text-green-600">All systems operational</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Critical Alerts</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-red-700">{additionalMetrics.criticalAlerts}</div>
                <div className="text-xs text-red-600">Requires attention</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Warning Alerts</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-yellow-700">{additionalMetrics.warningAlerts}</div>
                <div className="text-xs text-yellow-600">Monitor closely</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}