import { useState } from 'react'
import { Link } from 'react-router-dom'

export function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([
    {
      id: '1',
      type: 'efficiency',
      title: 'Optimize Gate Assignment',
      description: 'Reassign EK205 to Gate B7 to reduce taxi time by 8 minutes',
      impact: 'High',
      savings: '$2,400',
      priority: 'high',
      status: 'pending',
      category: 'Ground Operations',
      implementationTime: '15 minutes',
      confidence: 95,
      affectedFlights: ['EK205', 'EK301']
    },
    {
      id: '2',
      type: 'crew',
      title: 'Crew Rest Optimization',
      description: 'Adjust crew rotation to prevent fatigue violations on long-haul routes',
      impact: 'Medium',
      savings: 'Compliance',
      priority: 'medium',
      status: 'pending',
      category: 'Crew Management',
      implementationTime: '2 hours',
      confidence: 88,
      affectedFlights: ['EK203', 'EK405', 'EK501']
    },
    {
      id: '3',
      type: 'fuel',
      title: 'Fuel Efficiency Route',
      description: 'Alternative routing for EK401 can save 450kg fuel',
      impact: 'Medium',
      savings: '$680',
      priority: 'low',
      status: 'pending',
      category: 'Flight Operations',
      implementationTime: '30 minutes',
      confidence: 92,
      affectedFlights: ['EK401']
    },
    {
      id: '4',
      type: 'maintenance',
      title: 'Predictive Maintenance Alert',
      description: 'Schedule maintenance for A6-EUA based on sensor data analysis',
      impact: 'High',
      savings: '$15,000',
      priority: 'high',
      status: 'pending',
      category: 'Maintenance',
      implementationTime: '4 hours',
      confidence: 97,
      affectedFlights: ['EK203', 'EK701']
    },
    {
      id: '5',
      type: 'weather',
      title: 'Weather Route Optimization',
      description: 'Adjust flight paths to avoid turbulence and reduce flight time',
      impact: 'Medium',
      savings: '$3,200',
      priority: 'medium',
      status: 'implemented',
      category: 'Flight Operations',
      implementationTime: '20 minutes',
      confidence: 85,
      affectedFlights: ['EK501', 'EK801']
    },
    {
      id: '6',
      type: 'passenger',
      title: 'Passenger Flow Optimization',
      description: 'Redistribute check-in counters to reduce wait times',
      impact: 'Low',
      savings: '$1,800',
      priority: 'low',
      status: 'dismissed',
      category: 'Passenger Services',
      implementationTime: '1 hour',
      confidence: 78,
      affectedFlights: ['Multiple']
    }
  ])

  const [selectedRecommendation, setSelectedRecommendation] = useState<any>(null)
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')

  const filteredRecommendations = recommendations.filter(rec => {
    const categoryMatch = filterCategory === 'all' || rec.category === filterCategory
    const statusMatch = filterStatus === 'all' || rec.status === filterStatus
    const priorityMatch = filterPriority === 'all' || rec.priority === filterPriority
    return categoryMatch && statusMatch && priorityMatch
  })

  const updateRecommendationStatus = (id: string, newStatus: string) => {
    setRecommendations(prev => prev.map(rec => 
      rec.id === id ? { ...rec, status: newStatus } : rec
    ))
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-blue-100 text-blue-800'
      case 'implemented': return 'bg-green-100 text-green-800'
      case 'dismissed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'efficiency': return '⚡'
      case 'crew': return '👥'
      case 'fuel': return '⛽'
      case 'maintenance': return '🔧'
      case 'weather': return '🌤️'
      case 'passenger': return '🎫'
      default: return '💡'
    }
  }

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Recommendations</h1>
                <p className="text-gray-600">AI-powered operational optimization suggestions</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link to="/simulations" className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Run Simulations
              </Link>
              <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Generate New
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex space-x-4 mb-6">
            <select 
              value={filterCategory} 
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="Ground Operations">Ground Operations</option>
              <option value="Crew Management">Crew Management</option>
              <option value="Flight Operations">Flight Operations</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Passenger Services">Passenger Services</option>
            </select>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="implemented">Implemented</option>
              <option value="dismissed">Dismissed</option>
            </select>
            <select 
              value={filterPriority} 
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Pending</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recommendations.filter(r => r.status === 'pending').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Implemented</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recommendations.filter(r => r.status === 'implemented').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">High Priority</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recommendations.filter(r => r.priority === 'high').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Total Savings</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">$24K</div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {filteredRecommendations.map((rec) => (
            <div key={rec.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className="text-2xl mt-1">{getTypeIcon(rec.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{rec.title}</h3>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(rec.priority)}`}>
                        {rec.priority.toUpperCase()}
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(rec.status)}`}>
                        {rec.status.charAt(0).toUpperCase() + rec.status.slice(1)}
                      </div>
                    </div>
                    <p className="text-gray-600 mb-4">{rec.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Impact:</span>
                        <span className="text-gray-900 font-medium ml-2">{rec.impact}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Savings:</span>
                        <span className="text-green-600 font-medium ml-2">{rec.savings}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Time:</span>
                        <span className="text-gray-900 font-medium ml-2">{rec.implementationTime}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Confidence:</span>
                        <span className="text-gray-900 font-medium ml-2">{rec.confidence}%</span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-sm text-gray-500">Affected Flights: </span>
                      <span className="text-sm text-gray-900">{rec.affectedFlights.join(', ')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {rec.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => updateRecommendationStatus(rec.id, 'dismissed')}
                        className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Dismiss
                      </button>
                      <button 
                        onClick={() => updateRecommendationStatus(rec.id, 'implemented')}
                        className="px-3 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                      >
                        Implement
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => setSelectedRecommendation(rec)}
                    className="px-3 py-2 text-sm font-medium text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recommendation Detail Modal */}
        {selectedRecommendation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="text-3xl">{getTypeIcon(selectedRecommendation.type)}</div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedRecommendation.title}</h2>
                    <p className="text-gray-600">{selectedRecommendation.category}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedRecommendation(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendation Details</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedRecommendation.status)}`}>
                          {selectedRecommendation.status.charAt(0).toUpperCase() + selectedRecommendation.status.slice(1)}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Priority:</span>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedRecommendation.priority)}`}>
                          {selectedRecommendation.priority.toUpperCase()}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Category:</span>
                        <span className="text-gray-900">{selectedRecommendation.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Impact:</span>
                        <span className="text-gray-900">{selectedRecommendation.impact}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Savings:</span>
                        <span className="text-green-600 font-medium">{selectedRecommendation.savings}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Implementation Time:</span>
                        <span className="text-gray-900">{selectedRecommendation.implementationTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Confidence:</span>
                        <span className="text-gray-900">{selectedRecommendation.confidence}%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
                    <p className="text-gray-700">{selectedRecommendation.description}</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Affected Flights</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedRecommendation.affectedFlights.map((flight: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          {flight}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Confidence Score</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">AI Confidence:</span>
                        <span className="text-gray-900">{selectedRecommendation.confidence}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-green-500 h-3 rounded-full"
                          style={{ width: `${selectedRecommendation.confidence}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      {selectedRecommendation.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => updateRecommendationStatus(selectedRecommendation.id, 'implemented')}
                            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors"
                          >
                            Implement Recommendation
                          </button>
                          <button 
                            onClick={() => updateRecommendationStatus(selectedRecommendation.id, 'dismissed')}
                            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors"
                          >
                            Dismiss Recommendation
                          </button>
                        </>
                      )}
                      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
                        Schedule Implementation
                      </button>
                      <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors">
                        Run Simulation
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  onClick={() => setSelectedRecommendation(null)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <Link 
                  to="/simulations" 
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Test with Simulation
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}