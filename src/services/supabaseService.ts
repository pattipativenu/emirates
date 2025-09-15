import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'

type OperationalHealth = Database['public']['Tables']['operational_health']['Row']
type Alert = Database['public']['Tables']['alerts']['Row']
type CrewMember = Database['public']['Tables']['emirates_crew']['Row']
type Aircraft = Database['public']['Tables']['aircraft']['Row']

export class SupabaseService {
  // Operational Health Methods
  static async getOperationalHealth(): Promise<OperationalHealth | null> {
    const { data, error } = await supabase
      .from('operational_health')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      console.error('Error fetching operational health:', error)
      return null
    }

    return data
  }

  static async updateOperationalHealth(metrics: Partial<OperationalHealth>): Promise<boolean> {
    const { error } = await supabase
      .from('operational_health')
      .insert({
        ...metrics,
        updated_at: new Date().toISOString()
      })

    if (error) {
      console.error('Error updating operational health:', error)
      return false
    }

    return true
  }

  // Alerts Methods
  static async getAlerts(limit = 10): Promise<Alert[]> {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching alerts:', error)
      return []
    }

    return data || []
  }

  static async createAlert(alert: Database['public']['Tables']['alerts']['Insert']): Promise<boolean> {
    const { error } = await supabase
      .from('alerts')
      .insert(alert)

    if (error) {
      console.error('Error creating alert:', error)
      return false
    }

    return true
  }

  static async updateAlertStatus(id: string, status: Alert['status']): Promise<boolean> {
    const { error } = await supabase
      .from('alerts')
      .update({ 
        status, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', id)

    if (error) {
      console.error('Error updating alert status:', error)
      return false
    }

    return true
  }

  // Crew Methods
  static async getCrewMembers(): Promise<CrewMember[]> {
    const { data, error } = await supabase
      .from('emirates_crew')
      .select('*')
      .order('name', { ascending: true })

    if (error) {
      console.error('Error fetching crew members:', error)
      return []
    }

    return data || []
  }

  static async updateCrewStatus(id: string, status: CrewMember['status']): Promise<boolean> {
    const { error } = await supabase
      .from('emirates_crew')
      .update({ 
        status, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', id)

    if (error) {
      console.error('Error updating crew status:', error)
      return false
    }

    return true
  }

  // Aircraft Methods
  static async getAircraft(): Promise<Aircraft[]> {
    const { data, error } = await supabase
      .from('aircraft')
      .select('*')
      .order('registration', { ascending: true })

    if (error) {
      console.error('Error fetching aircraft:', error)
      return []
    }

    return data || []
  }

  static async updateAircraftStatus(id: string, status: Aircraft['status']): Promise<boolean> {
    const { error } = await supabase
      .from('aircraft')
      .update({ 
        status, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', id)

    if (error) {
      console.error('Error updating aircraft status:', error)
      return false
    }

    return true
  }

  // Real-time Subscriptions
  static subscribeToAlerts(callback: (alert: Alert) => void) {
    return supabase
      .channel('alerts')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => callback(payload.new as Alert)
      )
      .subscribe()
  }

  static subscribeToOperationalHealth(callback: (health: OperationalHealth) => void) {
    return supabase
      .channel('operational_health')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'operational_health' },
        (payload) => callback(payload.new as OperationalHealth)
      )
      .subscribe()
  }
}