import { useState, useEffect } from 'react'
import { CrewSupabaseService, type CrewMember } from '@/services/crewSupabaseService'
import { FatigueMonitor } from './FatigueMonitor'
import { LiveMetricsPanel } from './LiveMetricsPanel'
import { FatigueRiskAssessment } from './FatigueRiskAssessment'
import { RegionSelector } from './RegionSelector'
import { AlertTriangle, Users, Heart } from 'lucide-react'

interface CrewFatigueDashboardProps {
  className?: string
}

export function CrewFatigueDashboard({ className = '' }: CrewFatigueDashboardProps) {
  const [crewMembers, setCrewMembers] = useState<CrewMember[]>([])
  const [selectedRegion, setSelectedRegion] = useState<string>('all')
  const [availableRegions, setAvailableRegions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Live update interval
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [regions, crew] = await Promise.all([
          CrewSupabaseService.getAvailableRegions(),
          CrewSupabaseService.getAllCrewMembers(
            selectedRegion !== 'all' ? { regions: [selectedRegion] } : undefined
          )
        ])

        setAvailableRegions(regions)
        setCrewMembers(crew)
        setLastUpdated(new Date())
      } catch (error) {
        console.error('Error fetching crew data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    // Update every 2 minutes for live data
    const interval = setInterval(fetchData, 2 * 60 * 1000)
    return () => clearInterval(interval)
  }, [selectedRegion])

  // Simulate live updates for heart rate and other metrics (excluding fatigue)
  useEffect(() => {
    const updateLiveMetrics = () => {
      setCrewMembers(prev => prev.map(crew => {
        // Generate more realistic live heart rate variations
        const baseHeartRate = crew.heartRate || 70
        const variation = Math.floor(Math.random() * 8 - 4) // ±4 bpm variation
        const newHeartRate = Math.max(50, Math.min(120, baseHeartRate + variation))

        // Stress and wellness change gradually (not fatigue)
        const stressChange = Math.floor(Math.random() * 3 - 1) // ±1% change
        const wellnessChange = Math.floor(Math.random() * 3 - 1) // ±1% change

        return {
          ...crew,
          liveHeartRate: newHeartRate,
          // Don't update fatigue level here - it updates every 6 hours
          stressLevel: crew.stressLevel ? Math.max(0, Math.min(100, crew.stressLevel + stressChange)) : undefined,
          wellnessScore: crew.wellnessScore ? Math.max(0, Math.min(100, crew.wellnessScore + wellnessChange)) : undefined,
        }
      }))
      setLastUpdated(new Date())
    }

    // Update live metrics every 30 seconds (excluding fatigue)
    const liveInterval = setInterval(updateLiveMetrics, 30 * 1000)
    return () => clearInterval(liveInterval)
  }, [])

  // Separate interval for fatigue level updates (every 6 hours)
  useEffect(() => {
    const updateFatigueLevel = () => {
      setCrewMembers(prev => prev.map(crew => {
        // Fatigue level changes more slowly and realistically based on duty cycles
        const timeOfDay = new Date().getHours()
        let fatigueChange = 0

        // Increase fatigue during duty hours (6 AM - 10 PM)
        if (timeOfDay >= 6 && timeOfDay <= 22) {
          fatigueChange = Math.floor(Math.random() * 5 + 2) // +2 to +7% increase
        } else {
          // Decrease fatigue during rest hours
          fatigueChange = Math.floor(Math.random() * 8 - 10) // -10 to -2% decrease
        }

        const newFatigueLevel = Math.max(0, Math.min(100, crew.fatigueLevel + fatigueChange))

        return {
          ...crew,
          fatigueLevel: newFatigueLevel
        }
      }))
    }

    // Update fatigue levels every 6 hours
    const fatigueInterval = setInterval(updateFatigueLevel, 6 * 60 * 60 * 1000)
    return () => clearInterval(fatigueInterval)
  }, [])

  const getOverallStats = () => {
    const total = crewMembers.length
    const highFatigue = crewMembers.filter(crew => crew.fatigueLevel > 70).length
    const criticalFatigue = crewMembers.filter(crew => crew.fatigueLevel > 85).length
    const averageFatigue = total > 0 ? Math.round(crewMembers.reduce((sum, crew) => sum + crew.fatigueLevel, 0) / total) : 0
    const averageWellness = total > 0 ? Math.round(crewMembers.reduce((sum, crew) => sum + (crew.wellnessScore || 0), 0) / total) : 0

    return {
      total,
      highFatigue,
      criticalFatigue,
      averageFatigue,
      averageWellness
    }
  }

  const stats = getOverallStats()

  if (loading) {
    return (
      <div className={`bg-white rounded-lg p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Crew Fatigue Monitoring</h2>
              <p className="text-sm text-gray-500">
                Real-time fatigue assessment and wellness tracking
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-500">Live Updates</span>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Last updated</div>
              <div className="text-sm font-medium text-gray-900">
                {lastUpdated.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Region Selector */}
        <div className="mb-4">
          <RegionSelector
            regions={availableRegions}
            selectedRegion={selectedRegion === 'all' ? null : selectedRegion}
            onRegionChange={(region) => setSelectedRegion(region || 'all')}
          />
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <Users className="w-4 h-4 text-blue-600" />
              <div className="text-sm text-blue-600">Total Crew</div>
            </div>
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          </div>

          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <div className="text-sm text-yellow-600">High Fatigue</div>
            </div>
            <div className="text-2xl font-bold text-yellow-600">{stats.highFatigue}</div>
          </div>

          <div className="bg-red-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <div className="text-sm text-red-600">Critical Risk</div>
            </div>
            <div className="text-2xl font-bold text-red-600">{stats.criticalFatigue}</div>
          </div>

          <div className="bg-green-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-1">
              <Heart className="w-4 h-4 text-green-600" />
              <div className="text-sm text-green-600">Avg Wellness</div>
            </div>
            <div className="text-2xl font-bold text-green-600">{stats.averageWellness}%</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Fatigue Monitor */}
          <FatigueMonitor
            crewMembers={crewMembers}
            selectedRegion={selectedRegion}
          />

          {/* Live Metrics Panel */}
          <LiveMetricsPanel
            crewMembers={crewMembers}
            selectedRegion={selectedRegion}
          />
        </div>

        {/* Fatigue Risk Assessment */}
        <div className="mt-6">
          <FatigueRiskAssessment
            crewMembers={crewMembers}
            selectedRegion={selectedRegion}
          />
        </div>
      </div>
    </div>
  )
}