import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'
import { sanitizeForLogging, sanitizeDbInput, isValidUUID } from '@/utils/sanitization'

type OperationalHealth = Database['public']['Tables']['operational_health']['Row']
type Alert = Database['public']['Tables']['alerts']['Row']
type CrewMember = Database['public']['Tables']['emirates_crew']['Row']
type Aircraft = Database['public']['Tables']['aircraft']['Row']

export class SecureSupabaseService {
  // Operational Health Methods
  static async getOperationalHealth(): Promise<OperationalHealth | null> {
    try {
      const { data, error } = await supabase
        .from('operational_health')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (error) {
        console.error('Error fetching operational health:', sanitizeForLogging(error.message))
        return null
      }

      return data
    } catch (error) {
      console.error('Unexpected error in getOperationalHealth:', sanitizeForLogging(error))
      return null
    }
  }

  static async updateOperationalHealth(metrics: Partial<OperationalHealth>): Promise<boolean> {
    try {
      // Sanitize input data
      const sanitizedMetrics = sanitizeDbInput(metrics)
      
      const { error } = await supabase
        .from('operational_health')
        .insert({
          ...sanitizedMetrics,
          updated_at: new Date().toISOString()
        })

      if (error) {
        console.error('Error updating operational health:', sanitizeForLogging(error.message))
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error in updateOperationalHealth:', sanitizeForLogging(error))
      return false
    }
  }

  // Alerts Methods
  static async getAlerts(limit = 10): Promise<Alert[]> {
    try {
      // Validate limit parameter
      const validLimit = Math.min(Math.max(1, Number(limit) || 10), 100)
      
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(validLimit)

      if (error) {
        console.error('Error fetching alerts:', sanitizeForLogging(error.message))
        return []
      }

      return data || []
    } catch (error) {
      console.error('Unexpected error in getAlerts:', sanitizeForLogging(error))
      return []
    }
  }

  static async createAlert(alert: Database['public']['Tables']['alerts']['Insert']): Promise<boolean> {
    try {
      // Sanitize input data
      const sanitizedAlert = sanitizeDbInput(alert)
      
      // Validate required fields
      if (!sanitizedAlert.title || !sanitizedAlert.type || !sanitizedAlert.description) {
        console.error('Missing required fields for alert creation')
        return false
      }

      const { error } = await supabase
        .from('alerts')
        .insert(sanitizedAlert)

      if (error) {
        console.error('Error creating alert:', sanitizeForLogging(error.message))
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error in createAlert:', sanitizeForLogging(error))
      return false
    }
  }

  static async updateAlertStatus(id: string, status: Alert['status']): Promise<boolean> {
    try {
      // Validate UUID format
      if (!isValidUUID(id)) {
        console.error('Invalid UUID format for alert ID')
        return false
      }

      // Validate status value
      const validStatuses: Alert['status'][] = ['Open', 'Acknowledged', 'Resolved']
      if (!validStatuses.includes(status)) {
        console.error('Invalid status value')
        return false
      }

      const { error } = await supabase
        .from('alerts')
        .update({ 
          status, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', id)

      if (error) {
        console.error('Error updating alert status:', sanitizeForLogging(error.message))
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error in updateAlertStatus:', sanitizeForLogging(error))
      return false
    }
  }

  // Crew Methods
  static async getCrewMembers(): Promise<CrewMember[]> {
    try {
      const { data, error } = await supabase
        .from('emirates_crew')
        .select('*')
        .order('name', { ascending: true })

      if (error) {
        console.error('Error fetching crew members:', sanitizeForLogging(error.message))
        return []
      }

      return data || []
    } catch (error) {
      console.error('Unexpected error in getCrewMembers:', sanitizeForLogging(error))
      return []
    }
  }

  static async updateCrewStatus(id: string, status: CrewMember['status']): Promise<boolean> {
    try {
      // Validate UUID format
      if (!isValidUUID(id)) {
        console.error('Invalid UUID format for crew ID')
        return false
      }

      // Validate status value
      const validStatuses: CrewMember['status'][] = ['Available', 'On Duty', 'Rest', 'Unavailable']
      if (!validStatuses.includes(status)) {
        console.error('Invalid status value')
        return false
      }

      const { error } = await supabase
        .from('emirates_crew')
        .update({ 
          status, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', id)

      if (error) {
        console.error('Error updating crew status:', sanitizeForLogging(error.message))
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error in updateCrewStatus:', sanitizeForLogging(error))
      return false
    }
  }

  // Aircraft Methods
  static async getAircraft(): Promise<Aircraft[]> {
    try {
      const { data, error } = await supabase
        .from('aircraft')
        .select('*')
        .order('registration', { ascending: true })

      if (error) {
        console.error('Error fetching aircraft:', sanitizeForLogging(error.message))
        return []
      }

      return data || []
    } catch (error) {
      console.error('Unexpected error in getAircraft:', sanitizeForLogging(error))
      return []
    }
  }

  static async updateAircraftStatus(id: string, status: Aircraft['status']): Promise<boolean> {
    try {
      // Validate UUID format
      if (!isValidUUID(id)) {
        console.error('Invalid UUID format for aircraft ID')
        return false
      }

      // Validate status value
      const validStatuses: Aircraft['status'][] = ['In Flight', 'On Ground', 'Maintenance', 'Out of Service']
      if (!validStatuses.includes(status)) {
        console.error('Invalid status value')
        return false
      }

      const { error } = await supabase
        .from('aircraft')
        .update({ 
          status, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', id)

      if (error) {
        console.error('Error updating aircraft status:', sanitizeForLogging(error.message))
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error in updateAircraftStatus:', sanitizeForLogging(error))
      return false
    }
  }

  // Real-time Subscriptions
  static subscribeToAlerts(callback: (alert: Alert) => void) {
    return supabase
      .channel('alerts')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          try {
            callback(payload.new as Alert)
          } catch (error) {
            console.error('Error in alerts subscription callback:', sanitizeForLogging(error))
          }
        }
      )
      .subscribe()
  }

  static subscribeToOperationalHealth(callback: (health: OperationalHealth) => void) {
    return supabase
      .channel('operational_health')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'operational_health' },
        (payload) => {
          try {
            callback(payload.new as OperationalHealth)
          } catch (error) {
            console.error('Error in operational health subscription callback:', sanitizeForLogging(error))
          }
        }
      )
      .subscribe()
  }
}