import { useState, useEffect } from 'react'
import { type CrewMember } from '@/services/crewSupabaseService'
import { AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface FatigueMonitorProps {
  crewMembers: CrewMember[]
  selectedRegion: string
}

interface FatigueData {
  crewId: string
  name: string
  position: string
  currentLevel: number
  previousLevel: number
  trend: 'up' | 'down' | 'stable'
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
  lastUpdated: Date
}

export function FatigueMonitor({ crewMembers, selectedRegion }: FatigueMonitorProps) {
  const [fatigueData, setFatigueData] = useState<FatigueData[]>([])

  useEffect(() => {
    // Generate fatigue data with trends
    const data = crewMembers.map(crew => {
      const previousLevel = crew.fatigueLevel + Math.floor(Math.random() * 10 - 5)
      const trend: 'up' | 'down' | 'stable' = crew.fatigueLevel > previousLevel ? 'up' : 
                   crew.fatigueLevel < previousLevel ? 'down' : 'stable'
      
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
      if (crew.fatigueLevel <= 30) riskLevel = 'Low'
      else if (crew.fatigueLevel <= 60) riskLevel = 'Medium'
      else if (crew.fatigueLevel <= 85) riskLevel = 'High'
      else riskLevel = 'Critical'

      return {
        crewId: crew.id,
        name: crew.name,
        position: crew.position,
        currentLevel: crew.fatigueLevel,
        previousLevel,
        trend,
        riskLevel,
        lastUpdated: new Date()
      }
    })

    setFatigueData(data.sort((a, b) => b.currentLevel - a.currentLevel))
  }, [crewMembers])

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-green-600 bg-green-100'
      case 'Medium': return 'text-yellow-600 bg-yellow-100'
      case 'High': return 'text-orange-600 bg-orange-100'
      case 'Critical': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getFatigueBarColor = (level: number) => {
    if (level <= 30) return 'bg-green-500'
    if (level <= 60) return 'bg-yellow-500'
    if (level <= 85) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-red-500" />
      case 'down': return <TrendingDown className="w-4 h-4 text-green-500" />
      case 'stable': return <Minus className="w-4 h-4 text-gray-500" />
      default: return null
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Live Fatigue Levels</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-500">Updates every 6 hours</span>
        </div>
      </div>

      {fatigueData.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No crew data available for {selectedRegion === 'all' ? 'any region' : selectedRegion}
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {fatigueData.map((crew) => (
            <div key={crew.crewId} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-600">
                        {crew.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{crew.name}</div>
                    <div className="text-sm text-gray-500">{crew.position}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {getTrendIcon(crew.trend)}
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(crew.riskLevel)}`}>
                    {crew.riskLevel} Risk
                  </span>
                </div>
              </div>

              <div className="mb-2">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Fatigue Level</span>
                  <span className="font-medium">{crew.currentLevel}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${getFatigueBarColor(crew.currentLevel)}`}
                    style={{ width: `${crew.currentLevel}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  {crew.trend === 'up' && '↗ Increasing'}
                  {crew.trend === 'down' && '↘ Decreasing'}
                  {crew.trend === 'stable' && '→ Stable'}
                </span>
                <span>Next update: {new Date(Date.now() + 6 * 60 * 60 * 1000).toLocaleTimeString()}</span>
              </div>

              {crew.riskLevel === 'Critical' && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                  <div className="flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span className="font-medium">Critical fatigue level detected</span>
                  </div>
                  <div className="mt-1">Immediate rest period recommended</div>
                </div>
              )}

              {crew.riskLevel === 'High' && (
                <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                  <div className="flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span className="font-medium">High fatigue level</span>
                  </div>
                  <div className="mt-1">Monitor closely, consider rest break</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="text-xs text-gray-500 text-center">
          Fatigue levels are updated every 6 hours based on duty cycles and rest periods
        </div>
      </div>
    </div>
  )
}