import { useState, useEffect, useCallback } from 'react'
import { CrewSupabaseService, type RegionSummary } from '@/services/crewSupabaseService'
import { getRegions } from '@/data/airportData'

interface UseRegionalDataReturn {
  regions: string[]
  regionSummaries: RegionSummary[]
  loading: boolean
  error: string | null
  refreshRegionalData: () => Promise<void>
  selectedRegion: string | null
  setSelectedRegion: (region: string | null) => void
}

export function useRegionalData(): UseRegionalDataReturn {
  const [regions, setRegions] = useState<string[]>([])
  const [regionSummaries, setRegionSummaries] = useState<RegionSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null)

  const fetchRegionalData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch both regions and summaries in parallel
      const [regionsData, summariesData] = await Promise.all([
        CrewSupabaseService.getAvailableRegions(),
        CrewSupabaseService.getRegionalSummary(),
      ])
      
      setRegions(regionsData)
      setRegionSummaries(summariesData)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch regional data'
      setError(errorMessage)
      console.error('Error fetching regional data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshRegionalData = useCallback(async () => {
    await fetchRegionalData()
  }, [fetchRegionalData])

  useEffect(() => {
    fetchRegionalData()
  }, [fetchRegionalData])

  // Set up real-time subscription to update regional data when crew changes
  useEffect(() => {
    const unsubscribe = CrewSupabaseService.subscribeToCrewUpdates(() => {
      // Refresh regional summaries when any crew member changes
      // We debounce this to avoid too many updates
      const timeoutId = setTimeout(() => {
        fetchRegionalData()
      }, 1000)

      return () => clearTimeout(timeoutId)
    })

    return unsubscribe
  }, [fetchRegionalData])

  return {
    regions,
    regionSummaries,
    loading,
    error,
    refreshRegionalData,
    selectedRegion,
    setSelectedRegion,
  }
}