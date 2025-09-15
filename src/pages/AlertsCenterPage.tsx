import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { weatherService, AirportWeatherInfo } from '@/services/weatherService'

export function AlertsCenterPage() {
  const [alerts, setAlerts] = useState([
    {
      id: '1',
      type: 'critical',
      title: 'Flight EK203 Delayed',
      description: 'Aircraft maintenance issue detected. Estimated delay: 45 minutes',
      timestamp: '2 minutes ago',
      location: 'Gate A12',
      status: 'open',
      priority: 'high',
      assignedTo: 'Maintenance Team Alpha'
    },
    {
      id: '2',
      type: 'warning',
      title: 'Weather Advisory',
      description: 'Thunderstorm approaching DXB. Monitor conditions for next 2 hours',
      timestamp: '15 minutes ago',
      location: 'DXB Airport',
      status: 'acknowledged',
      priority: 'medium',
      assignedTo: 'Weather Operations'
    },
    {
      id: '3',
      type: 'info',
      title: 'Crew Schedule Update',
      description: 'Captain Ahmed reassigned to EK405 due to duty time regulations',
      timestamp: '1 hour ago',
      location: 'Crew Operations',
      status: 'resolved',
      priority: 'low',
      assignedTo: 'Crew Scheduling'
    },
    {
      id: '4',
      type: 'critical',
      title: 'Fuel Supply Issue',
      description: 'Low fuel pressure detected on Hydrant System 3. Immediate attention required.',
      timestamp: '5 minutes ago',
      location: 'Fuel Farm Station 3',
      status: 'open',
      priority: 'high',
      assignedTo: 'Fuel Operations Team'
    },
    {
      id: '5',
      type: 'warning',
      title: 'Gate Congestion Alert',
      description: 'Terminal 3 experiencing high traffic. Consider gate reassignments.',
      timestamp: '30 minutes ago',
      location: 'Terminal 3',
      status: 'acknowledged',
      priority: 'medium',
      assignedTo: 'Ground Operations'
    }
  ])

  const [selectedAlert, setSelectedAlert] = useState<any>(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [weatherAlerts, setWeatherAlerts] = useState<AirportWeatherInfo[]>([])

  // Fetch weather data for major Emirates hubs
  useEffect(() => {
    const fetchWeatherAlerts = async () => {
      try {
        const airports = ['DXB', 'LHR', 'JFK', 'SYD', 'CDG']
        const weatherData = await weatherService.getMultipleAirportsWeather(airports)
        
        // Filter airports with weather alerts
        const alertAirports = weatherData.filter(airport => 
          airport.operationalImpact.severity === 'high' || 
          airport.operationalImpact.severity === 'critical' ||
          airport.operationalImpact.alerts.length > 0
        )
        
        setWeatherAlerts(alertAirports)
      } catch (error) {
        console.error('Failed to fetch weather alerts:', error)
      }
    }

    fetchWeatherAlerts()
    
    // Refresh weather alerts every 15 minutes
    const interval = setInterval(fetchWeatherAlerts, 15 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const filteredAlerts = alerts.filter(alert => {
    const statusMatch = filterStatus === 'all' || alert.status === filterStatus
    const priorityMatch = filterPriority === 'all' || alert.priority === filterPriority
    return statusMatch && priorityMatch
  })

  const updateAlertStatus = (alertId: string, newStatus: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, status: newStatus } : alert
    ))
  }

  const acknowledgeAlert = (alertId: string) => {
    updateAlertStatus(alertId, 'acknowledged')
  }

  const resolveAlert = (alertId: string) => {
    updateAlertStatus(alertId, 'resolved')
  }

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Alerts Center</h1>
                <p className="text-gray-600">Real-time operational alerts and notifications</p>
              </div>
            </div>
            <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
              Create Alert
            </button>
          </div>

          {/* Filters */}
          <div className="flex space-x-4 mb-6">
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
            <select 
              value={filterPriority} 
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          
          {/* Alert Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Critical</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{alerts.filter(a => a.type === 'critical').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Warning</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{alerts.filter(a => a.type === 'warning').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Info</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{alerts.filter(a => a.type === 'info').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Resolved</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{alerts.filter(a => a.status === 'resolved').length}</div>
            </div>
          </div>
        </div>

        {/* Weather Alerts Section */}
        {weatherAlerts.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
                <h2 className="text-xl font-semibold text-gray-900">Weather Alerts ({weatherAlerts.length})</h2>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {weatherAlerts.map((airport) => (
                <div key={airport.iataCode} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-4">
                    <div className={`w-3 h-3 rounded-full mt-2 ${
                      airport.operationalImpact.severity === 'critical' ? 'bg-red-500' :
                      airport.operationalImpact.severity === 'high' ? 'bg-orange-500' :
                      'bg-yellow-500'
                    }`}></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Weather Alert - {airport.iataCode}
                          </h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            airport.operationalImpact.severity === 'critical' ? 'bg-red-100 text-red-800' :
                            airport.operationalImpact.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {airport.operationalImpact.severity.toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">Live</span>
                      </div>
                      <p className="text-gray-600 mb-3">
                        {airport.airport} - Delay risk: {airport.operationalImpact.delayRisk}%
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>📍 {airport.airport}</span>
                          <span>🌡️ {weatherService.formatTemperature(airport.weather.main.temp)}</span>
                          <span>💨 {airport.weather.wind.speed.toFixed(1)} m/s</span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            airport.operationalImpact.severity === 'critical' ? 'bg-red-100 text-red-700' :
                            airport.operationalImpact.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            WEATHER
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1 border border-blue-300 rounded hover:bg-blue-50 transition-colors">
                            View Weather Details
                          </button>
                        </div>
                      </div>
                      {airport.operationalImpact.alerts.length > 0 && (
                        <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                          <div className="text-sm font-medium text-yellow-800 mb-1">Active Alerts:</div>
                          <ul className="text-sm text-yellow-700 space-y-1">
                            {airport.operationalImpact.alerts.map((alert, index) => (
                              <li key={index} className="flex items-start space-x-1">
                                <span>•</span>
                                <span>{alert}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alerts List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">Operational Alerts ({filteredAlerts.length})</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {filteredAlerts.map((alert) => (
              <div key={alert.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start space-x-4">
                  <div className={`w-3 h-3 rounded-full mt-2 ${
                    alert.type === 'critical' ? 'bg-red-500' :
                    alert.type === 'warning' ? 'bg-yellow-500' :
                    'bg-blue-500'
                  }`}></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-gray-900">{alert.title}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          alert.status === 'open' ? 'bg-red-100 text-red-800' :
                          alert.status === 'acknowledged' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">{alert.timestamp}</span>
                    </div>
                    <p className="text-gray-600 mb-3">{alert.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>📍 {alert.location}</span>
                        <span>👤 {alert.assignedTo}</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          alert.priority === 'high' ? 'bg-red-100 text-red-700' :
                          alert.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {alert.priority.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        {alert.status === 'open' && (
                          <button 
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="text-sm text-yellow-600 hover:text-yellow-700 font-medium px-3 py-1 border border-yellow-300 rounded hover:bg-yellow-50 transition-colors"
                          >
                            Acknowledge
                          </button>
                        )}
                        {alert.status !== 'resolved' && (
                          <button 
                            onClick={() => resolveAlert(alert.id)}
                            className="text-sm text-green-600 hover:text-green-700 font-medium px-3 py-1 border border-green-300 rounded hover:bg-green-50 transition-colors"
                          >
                            Resolve
                          </button>
                        )}
                        <button 
                          onClick={() => setSelectedAlert(alert)}
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1 border border-blue-300 rounded hover:bg-blue-50 transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Detail Modal */}
        {selectedAlert && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Alert Details</h2>
                <button 
                  onClick={() => setSelectedAlert(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Title</label>
                  <p className="text-lg font-semibold text-gray-900">{selectedAlert.title}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-gray-700">{selectedAlert.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <p className="text-gray-900 capitalize">{selectedAlert.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Priority</label>
                    <p className="text-gray-900 capitalize">{selectedAlert.priority}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Location</label>
                    <p className="text-gray-900">{selectedAlert.location}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Assigned To</label>
                    <p className="text-gray-900">{selectedAlert.assignedTo}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Timestamp</label>
                  <p className="text-gray-900">{selectedAlert.timestamp}</p>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  onClick={() => setSelectedAlert(null)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <Link 
                  to="/crew-hub" 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Related Data
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}