import { useState } from 'react'
import { Link } from 'react-router-dom'

export function OpsBriefGeneratorPage() {
  const [briefType, setBriefType] = useState('Daily Operations Brief')
  const [timePeriod, setTimePeriod] = useState('Current Shift')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedBrief, setGeneratedBrief] = useState<any>(null)

  const [recentBriefs, setRecentBriefs] = useState([
    {
      id: '1',
      title: 'Daily Operations Brief - Dec 8',
      type: 'Daily Operations Brief',
      generatedAt: '2 hours ago',
      status: 'completed',
      size: '2.4 MB',
      pages: 12
    },
    {
      id: '2',
      title: 'Shift Handover - Night Shift',
      type: 'Shift Handover Brief',
      generatedAt: '8 hours ago',
      status: 'completed',
      size: '1.8 MB',
      pages: 8
    },
    {
      id: '3',
      title: 'Weather Impact Brief - Dec 7',
      type: 'Weather Impact Brief',
      generatedAt: '1 day ago',
      status: 'completed',
      size: '3.1 MB',
      pages: 15
    },
    {
      id: '4',
      title: 'Maintenance Brief - Weekly',
      type: 'Maintenance Brief',
      generatedAt: '2 days ago',
      status: 'completed',
      size: '4.2 MB',
      pages: 18
    },
    {
      id: '5',
      title: 'Emergency Response Brief',
      type: 'Emergency Brief',
      generatedAt: '3 days ago',
      status: 'completed',
      size: '1.5 MB',
      pages: 6
    }
  ])

  const generateBrief = () => {
    setIsGenerating(true)
    
    // Simulate brief generation
    setTimeout(() => {
      const newBrief = {
        id: Date.now().toString(),
        title: `${briefType} - ${new Date().toLocaleDateString()}`,
        type: briefType,
        generatedAt: 'Just now',
        status: 'completed',
        size: '2.1 MB',
        pages: Math.floor(Math.random() * 15) + 5,
        content: {
          summary: 'Operational status is within normal parameters with minor delays expected due to weather conditions.',
          keyMetrics: {
            onTimePerformance: '94.2%',
            flightsScheduled: 156,
            crewAvailability: '98.1%',
            gateUtilization: '87.3%'
          },
          alerts: [
            'Weather advisory for thunderstorms 14:00-18:00',
            'Gate C15 scheduled maintenance 16:00-20:00',
            'Crew fatigue monitoring for long-haul flights'
          ],
          recommendations: [
            'Consider gate reassignments for afternoon flights',
            'Monitor fuel consumption due to weather routing',
            'Prepare backup crew for potential delays'
          ]
        }
      }
      
      setGeneratedBrief(newBrief)
      setRecentBriefs(prev => [newBrief, ...prev])
      setIsGenerating(false)
    }, 3000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'generating': return 'bg-blue-100 text-blue-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Daily Operations Brief': return '📊'
      case 'Shift Handover Brief': return '🔄'
      case 'Weather Impact Brief': return '🌤️'
      case 'Maintenance Brief': return '🔧'
      case 'Emergency Brief': return '🚨'
      default: return '📄'
    }
  }

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Ops Brief Generator</h1>
                <p className="text-gray-600">Automated operational briefing documents</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link to="/alerts-center" className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                View Alerts
              </Link>
              <button className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Schedule Brief
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">📊</div>
                <span className="text-sm font-medium text-gray-600">Daily Briefs</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recentBriefs.filter(b => b.type === 'Daily Operations Brief').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">🔄</div>
                <span className="text-sm font-medium text-gray-600">Handover Briefs</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recentBriefs.filter(b => b.type === 'Shift Handover Brief').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">🌤️</div>
                <span className="text-sm font-medium text-gray-600">Weather Briefs</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recentBriefs.filter(b => b.type === 'Weather Impact Brief').length}</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">📄</div>
                <span className="text-sm font-medium text-gray-600">Total Briefs</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">{recentBriefs.length}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Generate Brief */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Generate New Brief</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Brief Type</label>
                <select 
                  value={briefType}
                  onChange={(e) => setBriefType(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                >
                  <option>Daily Operations Brief</option>
                  <option>Shift Handover Brief</option>
                  <option>Weather Impact Brief</option>
                  <option>Maintenance Brief</option>
                  <option>Emergency Brief</option>
                  <option>Weekly Summary Brief</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
                <select 
                  value={timePeriod}
                  onChange={(e) => setTimePeriod(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                >
                  <option>Current Shift</option>
                  <option>Next 24 Hours</option>
                  <option>Next 48 Hours</option>
                  <option>Past 24 Hours</option>
                  <option>Custom Range</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Include Sections</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500" />
                    <span className="ml-2 text-sm text-gray-700">Operational Summary</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500" />
                    <span className="ml-2 text-sm text-gray-700">Active Alerts</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500" />
                    <span className="ml-2 text-sm text-gray-700">Flight Status</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500" />
                    <span className="ml-2 text-sm text-gray-700">Crew Status</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500" />
                    <span className="ml-2 text-sm text-gray-700">Weather Forecast</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500" />
                    <span className="ml-2 text-sm text-gray-700">Recommendations</span>
                  </label>
                </div>
              </div>
              <button 
                onClick={generateBrief}
                disabled={isGenerating}
                className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg transition-colors font-medium"
              >
                {isGenerating ? 'Generating Brief...' : 'Generate Brief'}
              </button>
            </div>
          </div>

          {/* Recent Briefs */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Briefs</h2>
            <div className="space-y-4">
              {recentBriefs.map((brief) => (
                <div key={brief.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="text-xl">{getTypeIcon(brief.type)}</div>
                      <div>
                        <h3 className="font-medium text-gray-900">{brief.title}</h3>
                        <p className="text-sm text-gray-600">{brief.type}</p>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(brief.status)}`}>
                      {brief.status}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Generated {brief.generatedAt}</span>
                    <div className="flex items-center space-x-4">
                      <span>{brief.pages} pages</span>
                      <span>{brief.size}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-3">
                    <button className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors">
                      View
                    </button>
                    <button className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200 transition-colors">
                      Download
                    </button>
                    <button className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200 transition-colors">
                      Share
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Generated Brief Preview Modal */}
        {generatedBrief && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="text-3xl">{getTypeIcon(generatedBrief.type)}</div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{generatedBrief.title}</h2>
                    <p className="text-gray-600">Generated {generatedBrief.generatedAt}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setGeneratedBrief(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Executive Summary</h3>
                  <p className="text-gray-700">{generatedBrief.content.summary}</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(generatedBrief.content.keyMetrics).map(([key, value]) => (
                    <div key={key} className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                      <div className="text-lg font-bold text-gray-900">{String(value)}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Active Alerts</h3>
                  <div className="space-y-2">
                    {generatedBrief.content.alerts.map((alert: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span className="text-gray-700">{alert}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Recommendations</h3>
                  <div className="space-y-2">
                    {generatedBrief.content.recommendations.map((rec: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-700">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  onClick={() => setGeneratedBrief(null)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Download PDF
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Share Brief
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}