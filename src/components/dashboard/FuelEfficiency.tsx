import { useState, useEffect } from 'react'
import { globalMetrics } from '@/store/globalMetrics'

export function FuelEfficiency() {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null)
  const [selectedView, setSelectedView] = useState<'efficiency' | 'emissions'>('efficiency')
  // Subscribe to global metrics updates for future use
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      // Future: Update component when metrics change
    })
    return unsubscribe
  }, [])

  const aircraftData = [
    { model: 'A6-EUA', type: 'A-380', efficiency: 3.2, co2: 11.8, color: '#3b82f6', status: 'good', routes: 12 },
    { model: 'A6-EVA', type: '777-300ER', efficiency: 4.1, co2: 13.2, color: '#10b981', status: 'attention', routes: 8 },
    { model: 'A6-EWA', type: '787-9', efficiency: 2.8, co2: 10.5, color: '#f59e0b', status: 'excellent', routes: 15 },
    { model: 'A6-EXA', type: 'A350-900', efficiency: 3.0, co2: 11.1, color: '#8b5cf6', status: 'excellent', routes: 11 },
    { model: 'A6-EYA', type: '777-200LR', efficiency: 4.3, co2: 14.1, color: '#ef4444', status: 'poor', routes: 6 },
    { model: 'A6-EZA', type: 'A380-800', efficiency: 3.4, co2: 12.3, color: '#06b6d4', status: 'good', routes: 9 }
  ]

  const maxEfficiency = Math.max(...aircraftData.map(d => d.efficiency))
  const maxCO2 = Math.max(...aircraftData.map(d => d.co2))
  const avgEfficiency = aircraftData.reduce((sum, d) => sum + d.efficiency, 0) / aircraftData.length
  const totalCO2 = aircraftData.reduce((sum, d) => sum + d.co2, 0)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-100 text-green-800'
      case 'good': return 'bg-blue-100 text-blue-800'
      case 'attention': return 'bg-yellow-100 text-yellow-800'
      case 'poor': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Fuel Efficiency</h3>
          <p className="text-sm text-gray-500 mt-1">Fleet performance analytics</p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedView('efficiency')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${selectedView === 'efficiency'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Efficiency
          </button>
          <button
            onClick={() => setSelectedView('emissions')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${selectedView === 'emissions'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Emissions
          </button>
        </div>
      </div>

      {/* Enhanced Key Metrics */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
          <div className="text-2xl font-bold text-blue-900">{avgEfficiency.toFixed(2)}</div>
          <div className="text-sm text-blue-600 font-medium">Avg gal/mile</div>
          <div className="text-xs text-blue-500 mt-1">Fleet average</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-xl">
          <div className="text-2xl font-bold text-red-900">-2.5%</div>
          <div className="text-sm text-red-600 font-medium">YoY change</div>
          <div className="text-xs text-red-500 mt-1">Improvement needed</div>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
          <div className="text-2xl font-bold text-green-900">{totalCO2.toFixed(1)}</div>
          <div className="text-sm text-green-600 font-medium">CO2 metric tons</div>
          <div className="text-xs text-green-500 mt-1">Daily total</div>
        </div>
      </div>

      {/* Enhanced Interactive Chart */}
      <div className="mb-6">
        <div className="flex items-end justify-between h-32 space-x-2 mb-4">
          {aircraftData.map((aircraft, index) => {
            const value = selectedView === 'efficiency' ? aircraft.efficiency : aircraft.co2
            const maxValue = selectedView === 'efficiency' ? maxEfficiency : maxCO2
            const height = (value / maxValue) * 100

            return (
              <div
                key={index}
                className="relative flex-1 cursor-pointer group"
                onMouseEnter={() => setHoveredBar(index)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <div
                  className="rounded-t-lg transition-all duration-500 ease-out relative overflow-hidden"
                  style={{
                    height: `${height}%`,
                    backgroundColor: aircraft.color,
                    transform: hoveredBar === index ? 'scaleY(1.05) scaleX(1.2)' : 'scaleY(1)',
                    transformOrigin: 'bottom',
                    boxShadow: hoveredBar === index ? `0 0 20px ${aircraft.color}40` : 'none'
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white opacity-20"></div>
                  {hoveredBar === index && (
                    <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-4 py-3 rounded-lg whitespace-nowrap z-10 shadow-xl">
                      <div className="font-semibold text-center mb-1">{aircraft.model}</div>
                      <div className="space-y-1">
                        <div>⛽ {aircraft.efficiency} gal/mile</div>
                        <div>🌍 {aircraft.co2} CO2 tons</div>
                        <div>✈️ {aircraft.routes} routes today</div>
                      </div>
                      <div className={`mt-2 px-2 py-1 rounded text-xs text-center ${getStatusColor(aircraft.status)}`}>
                        {aircraft.status}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Enhanced Aircraft labels */}
        <div className="grid grid-cols-6 gap-1 text-xs">
          {aircraftData.map((aircraft, index) => (
            <div
              key={index}
              className={`text-center transition-all duration-200 p-2 rounded ${hoveredBar === index ? 'bg-gray-100 font-semibold' : ''
                }`}
            >
              <div className="font-medium text-gray-700">{aircraft.type}</div>
              <div className="text-gray-500">{aircraft.model}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Status Indicators */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-700">Performance Status</h4>
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-600">Excellent (2.5-3.0)</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-gray-600">Good (3.0-3.5)</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-gray-600">Attention (3.5-4.0)</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-gray-600">Poor (4.0+)</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm font-semibold text-gray-700 mb-2">Fleet Summary</div>
          <div className="space-y-1 text-xs text-gray-600">
            <div>{aircraftData.filter(a => a.status === 'excellent').length} Excellent performers</div>
            <div>{aircraftData.filter(a => a.status === 'good').length} Good efficiency</div>
            <div>{aircraftData.filter(a => a.status === 'attention').length} Need attention</div>
            <div>{aircraftData.filter(a => a.status === 'poor').length} Require optimization</div>
          </div>
        </div>
      </div>
    </div>
  )
}