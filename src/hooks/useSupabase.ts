import { useState, useEffect } from 'react'
import { SupabaseService } from '@/services/supabaseService'
import type { Database } from '@/lib/supabase'

type OperationalHealth = Database['public']['Tables']['operational_health']['Row']
type Alert = Database['public']['Tables']['alerts']['Row']
type CrewMember = Database['public']['Tables']['crew_members']['Row']
type Aircraft = Database['public']['Tables']['aircraft']['Row']

// Hook for operational health data
export function useOperationalHealth() {
  const [data, setData] = useState<OperationalHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const health = await SupabaseService.getOperationalHealth()
        setData(health)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch operational health')
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    // Subscribe to real-time updates
    const subscription = SupabaseService.subscribeToOperationalHealth((newHealth) => {
      setData(newHealth)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return { data, loading, error }
}

// Hook for alerts data
export function useAlerts(limit = 10) {
  const [data, setData] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const alerts = await SupabaseService.getAlerts(limit)
        setData(alerts)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch alerts')
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    // Subscribe to real-time updates
    const subscription = SupabaseService.subscribeToAlerts((newAlert) => {
      setData(prev => [newAlert, ...prev.slice(0, limit - 1)])
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [limit])

  const updateAlertStatus = async (id: string, status: Alert['status']) => {
    const success = await SupabaseService.updateAlertStatus(id, status)
    if (success) {
      setData(prev => prev.map(alert => 
        alert.id === id ? { ...alert, status } : alert
      ))
    }
    return success
  }

  return { data, loading, error, updateAlertStatus }
}

// Hook for crew data
export function useCrewMembers() {
  const [data, setData] = useState<CrewMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const crew = await SupabaseService.getCrewMembers()
        setData(crew)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch crew members')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const updateCrewStatus = async (id: string, status: CrewMember['status']) => {
    const success = await SupabaseService.updateCrewStatus(id, status)
    if (success) {
      setData(prev => prev.map(member => 
        member.id === id ? { ...member, status } : member
      ))
    }
    return success
  }

  return { data, loading, error, updateCrewStatus }
}

// Hook for aircraft data
export function useAircraft() {
  const [data, setData] = useState<Aircraft[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const aircraft = await SupabaseService.getAircraft()
        setData(aircraft)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch aircraft')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const updateAircraftStatus = async (id: string, status: Aircraft['status']) => {
    const success = await SupabaseService.updateAircraftStatus(id, status)
    if (success) {
      setData(prev => prev.map(aircraft => 
        aircraft.id === id ? { ...aircraft, status } : aircraft
      ))
    }
    return success
  }

  return { data, loading, error, updateAircraftStatus }
}