import { useState, useEffect, useCallback } from 'react'
import { CrewSupabaseService, type CrewWellnessMetrics } from '@/services/crewSupabaseService'

interface UseCrewWellnessReturn {
  wellnessMetrics: CrewWellnessMetrics | null
  loading: boolean
  error: string | null
  refreshWellness: () => Promise<void>
  updateWellness: (wellness: Partial<CrewWellnessMetrics>) => Promise<void>
}

export function useCrewWellness(crewId: string): UseCrewWellnessReturn {
  const [wellnessMetrics, setWellnessMetrics] = useState<CrewWellnessMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchWellnessData = useCallback(async () => {
    if (!crewId) return

    try {
      setLoading(true)
      setError(null)
      
      const data = await CrewSupabaseService.getCrewWellnessMetrics(crewId)
      setWellnessMetrics(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch wellness data'
      setError(errorMessage)
      console.error('Error fetching wellness data:', err)
    } finally {
      setLoading(false)
    }
  }, [crewId])

  const refreshWellness = useCallback(async () => {
    await fetchWellnessData()
  }, [fetchWellnessData])

  const updateWellness = useCallback(async (wellness: Partial<CrewWellnessMetrics>) => {
    if (!crewId) return

    try {
      setError(null)
      await CrewSupabaseService.updateCrewWellness(crewId, wellness)
      
      // Refresh data after update
      await fetchWellnessData()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update wellness data'
      setError(errorMessage)
      console.error('Error updating wellness data:', err)
      throw err
    }
  }, [crewId, fetchWellnessData])

  useEffect(() => {
    fetchWellnessData()
  }, [fetchWellnessData])

  // Set up real-time subscription for this specific crew member
  useEffect(() => {
    if (!crewId) return

    const unsubscribe = CrewSupabaseService.subscribeToCrewUpdates((updatedCrew) => {
      if (updatedCrew.id === crewId) {
        // Update wellness metrics when crew data changes
        setWellnessMetrics(prev => {
          if (!prev) return null
          
          return {
            ...prev,
            sleepQuality: updatedCrew.sleepQuality || prev.sleepQuality,
            heartRate: updatedCrew.heartRate || prev.heartRate,
            liveHeartRate: updatedCrew.liveHeartRate || prev.liveHeartRate,
            stressLevel: updatedCrew.stressLevel || prev.stressLevel,
            fatigueLevel: updatedCrew.fatigueLevel,
            wellnessScore: updatedCrew.wellnessScore || prev.wellnessScore,
            lastUpdated: new Date(),
          }
        })
      }
    })

    return unsubscribe
  }, [crewId])

  return {
    wellnessMetrics,
    loading,
    error,
    refreshWellness,
    updateWellness,
  }
}