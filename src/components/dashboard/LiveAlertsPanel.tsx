import { useState } from 'react'
import { Link } from 'react-router-dom'

export function LiveAlertsPanel() {
  const [alerts] = useState([
    {
      id: 1,
      title: 'Crew Fatigue Alert',
      severity: 'High',
      description: 'Pilot fatigue detected on Flight EK205',
      time: '2 minutes ago',
      impacted: 'EK205, EK301',
      color: 'red',
      icon: 'crew',
      location: 'DXB Terminal 3',
      status: 'Active'
    },
    {
      id: 2,
      title: 'Aircraft Maintenance',
      severity: 'Medium',
      description: 'A6-EUA requires scheduled maintenance',
      time: '15 minutes ago',
      impacted: 'EK203, EK405',
      color: 'yellow',
      icon: 'aircraft',
      location: 'DXB Hangar 5',
      status: 'In Progress'
    },
    {
      id: 3,
      title: 'Weather Advisory',
      severity: 'High',
      description: 'Thunderstorm approaching DXB airport',
      time: '30 minutes ago',
      impacted: '12 flights affected',
      color: 'red',
      icon: 'weather',
      location: 'DXB Airport',
      status: 'Monitoring'
    },
    {
      id: 4,
      title: 'Fuel Supply Issue',
      severity: 'Medium',
      description: 'Low fuel pressure at Hydrant System 3',
      time: '45 minutes ago',
      impacted: '3 flights delayed',
      color: 'yellow',
      icon: 'fuel',
      location: 'Fuel Farm Station 3',
      status: 'Resolving'
    }
  ])

  const [selectedAlert, setSelectedAlert] = useState<any>(null)

  const getSeverityBadge = (_severity: string, color: string) => {
    const badgeClasses = {
      red: 'bg-red-100 text-red-700 px-2 py-1 text-xs font-medium rounded-md',
      yellow: 'bg-yellow-100 text-yellow-700 px-2 py-1 text-xs font-medium rounded-md',
      blue: 'bg-blue-100 text-blue-700 px-2 py-1 text-xs font-medium rounded-md'
    }
    return badgeClasses[color as keyof typeof badgeClasses] || badgeClasses.blue
  }

  const getTransparentIcon = (iconType: string) => {
    const iconClass = "w-5 h-5 text-gray-400 opacity-60"
    
    switch (iconType) {
      case 'crew':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        )
      case 'aircraft':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        )
      case 'weather':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        )
      case 'fuel':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
          </svg>
        )
      default:
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        )
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Live Alerts</h2>
          <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
            {alerts.filter(a => a.severity === 'High').length} Critical
          </span>
        </div>
        <Link 
          to="/alerts-center" 
          className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors flex items-center space-x-1"
        >
          <span>View All</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {alerts.slice(0, 4).map((alert) => (
          <div 
            key={alert.id} 
            className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors cursor-pointer group"
            onClick={() => setSelectedAlert(alert)}
          >
            <div className="flex items-start space-x-3 mb-3">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                {getTransparentIcon(alert.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900 text-sm group-hover:text-blue-600 transition-colors">
                    {alert.title}
                  </h3>
                  <span className={getSeverityBadge(alert.severity, alert.color)}>
                    {alert.severity}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                  {alert.description}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center space-x-1">
                    <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{alert.location}</span>
                  </span>
                  <span>{alert.time}</span>
                </div>
                <div className="mt-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    alert.status === 'Active' ? 'bg-red-100 text-red-700' :
                    alert.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                    alert.status === 'Monitoring' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {alert.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <button className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200 transition-colors">
              Emergency Protocol
            </button>
            <button className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200 transition-colors">
              Notify Crew
            </button>
          </div>
          <div className="text-xs text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  {getTransparentIcon(selectedAlert.icon)}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedAlert.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedAlert(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              <p className="text-gray-700">{selectedAlert.description}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Location:</span>
                  <p className="font-medium">{selectedAlert.location}</p>
                </div>
                <div>
                  <span className="text-gray-500">Status:</span>
                  <p className="font-medium">{selectedAlert.status}</p>
                </div>
                <div>
                  <span className="text-gray-500">Severity:</span>
                  <p className="font-medium">{selectedAlert.severity}</p>
                </div>
                <div>
                  <span className="text-gray-500">Time:</span>
                  <p className="font-medium">{selectedAlert.time}</p>
                </div>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Impacted:</span>
                <p className="font-medium">{selectedAlert.impacted}</p>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button 
                onClick={() => setSelectedAlert(null)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              <Link 
                to="/alerts-center" 
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors text-center"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}