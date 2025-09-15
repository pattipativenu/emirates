import { useState, useEffect } from 'react'
import { globalMetrics } from '@/store/globalMetrics'

export function Header() {
  const [metrics, setMetrics] = useState(globalMetrics.getMetrics())
  const [currentTime, setCurrentTime] = useState(new Date())

  // Subscribe to global metrics updates
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      setMetrics(globalMetrics.getMetrics())
    })
    return unsubscribe
  }, [])

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formattedTime = currentTime.toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })

  return (
    <header className="bg-white/98 backdrop-blur-md border-b border-gray-100 shadow-sm rounded-b-2xl">
      <div className="px-8 py-6 max-w-full">
        {/* Header Top Section */}
        <div className="flex items-center justify-between mb-8">
          <div className="animate-fadeIn">
            <div className="flex items-center space-x-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                  Emirates AI Ops Center
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Real-time operations dashboard • {formattedTime}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6 animate-slideIn">
            {/* All Systems Connected Status */}
            <div className="flex items-center space-x-2 bg-green-100 text-green-800 px-4 py-2 rounded-2xl text-sm font-medium">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>100% • All Systems Connected</span>
            </div>

            {/* Notifications */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-blue-50 hover:bg-blue-100 rounded-2xl flex items-center justify-center cursor-pointer transition-colors group">
                  {/* Warning Triangle Icon - Same as Navigation */}
                  <svg className="w-5 h-5 text-blue-600 group-hover:text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  24
                </div>
              </div>

              {/* User Profile */}
              <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">VP</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">Venu Pattipati</div>
                  <div className="text-xs text-gray-500">Operations Director</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Professional Metrics Bar - Live Data */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="card-elevated p-8 text-center group cursor-pointer hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mr-4 group-hover:scale-105 transition-transform shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <span className="text-xs uppercase tracking-wider font-semibold text-gray-500 block">Operational Health</span>
                <div className="text-3xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">{Math.round(metrics.healthScore)}/100</div>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-green-50 rounded-2xl py-2 px-4">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-green-600">Live • Excellent Status</span>
            </div>
          </div>

          <div className="card-elevated p-8 text-center group cursor-pointer hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mr-4 group-hover:scale-105 transition-transform shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <span className="text-xs uppercase tracking-wider font-semibold text-gray-500 block">On-Time Performance</span>
                <div className="text-3xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{metrics.onTimePercentage}%</div>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-blue-50 rounded-2xl py-2 px-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-blue-600">Live • {metrics.onTimeFlights} flights</span>
            </div>
          </div>

          <div className="card-elevated p-8 text-center group cursor-pointer hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 group-hover:scale-105 transition-transform shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="text-left">
                <span className="text-xs uppercase tracking-wider font-semibold text-gray-500 block">Crew Coverage</span>
                <div className="text-3xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">98%</div>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-purple-50 rounded-2xl py-2 px-4">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-purple-600">Live • 1,240 available</span>
            </div>
          </div>

          <div className="card-elevated p-8 text-center group cursor-pointer hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4 group-hover:scale-105 transition-transform shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <span className="text-xs uppercase tracking-wider font-semibold text-gray-500 block">Avg Turnaround</span>
                <div className="text-3xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{Math.round(metrics.avgTurnaround)}</div>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-orange-50 rounded-2xl py-2 px-4">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-orange-600">Live • minutes avg</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}