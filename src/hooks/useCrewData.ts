import { useState, useEffect, useCallback } from 'react'
import { CrewSupabaseService, type CrewMember, type CrewFilter } from '@/services/crewSupabaseService'

interface UseCrewDataReturn {
  crewMembers: CrewMember[]
  loading: boolean
  error: string | null
  refreshData: () => Promise<void>
  totalCount: number
}

export function useCrewData(filters?: CrewFilter): UseCrewDataReturn {
  const [crewMembers, setCrewMembers] = useState<CrewMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCrewData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await CrewSupabaseService.getAllCrewMembers(filters)
      setCrewMembers(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch crew data'
      setError(errorMessage)
      console.error('Error fetching crew data:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  const refreshData = useCallback(async () => {
    await fetchCrewData()
  }, [fetchCrewData])

  useEffect(() => {
    fetchCrewData()
  }, [fetchCrewData])

  // Set up real-time subscription
  useEffect(() => {
    const unsubscribe = CrewSupabaseService.subscribeToCrewUpdates((updatedCrew) => {
      setCrewMembers(prev => {
        const index = prev.findIndex(crew => crew.id === updatedCrew.id)
        if (index >= 0) {
          // Update existing crew member
          const updated = [...prev]
          updated[index] = updatedCrew
          return updated
        } else {
          // Add new crew member
          return [...prev, updatedCrew]
        }
      })
    })

    return unsubscribe
  }, [])

  return {
    crewMembers,
    loading,
    error,
    refreshData,
    totalCount: crewMembers.length,
  }
}