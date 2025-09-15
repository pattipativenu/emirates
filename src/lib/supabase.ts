import { createClient } from '@supabase/supabase-js'

// Replace these with your actual Supabase project credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'your-supabase-url'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types (you can generate these from Supabase CLI)
export interface Database {
  public: {
    Tables: {
      operational_health: {
        Row: {
          id: string
          on_time_performance: number
          operational_health: number
          crew_coverage: number
          avg_turnaround: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          on_time_performance: number
          operational_health: number
          crew_coverage: number
          avg_turnaround: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          on_time_performance?: number
          operational_health?: number
          crew_coverage?: number
          avg_turnaround?: number
          updated_at?: string
        }
      }
      alerts: {
        Row: {
          id: string
          title: string
          type: string
          severity: 'Low' | 'Medium' | 'High'
          status: 'Open' | 'Acknowledged' | 'Resolved'
          description: string
          created_at: string
          updated_at: string
          route?: string
          station?: string
        }
        Insert: {
          id?: string
          title: string
          type: string
          severity: 'Low' | 'Medium' | 'High'
          status?: 'Open' | 'Acknowledged' | 'Resolved'
          description: string
          created_at?: string
          updated_at?: string
          route?: string
          station?: string
        }
        Update: {
          id?: string
          title?: string
          type?: string
          severity?: 'Low' | 'Medium' | 'High'
          status?: 'Open' | 'Acknowledged' | 'Resolved'
          description?: string
          updated_at?: string
          route?: string
          station?: string
        }
      }
      crew_members: {
        Row: {
          id: string
          name: string
          position: string
          status: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
          fatigue_level: number
          next_duty: string
          rest_compliance: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          position: string
          status?: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
          fatigue_level: number
          next_duty: string
          rest_compliance?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          position?: string
          status?: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
          fatigue_level?: number
          next_duty?: string
          rest_compliance?: boolean
          updated_at?: string
        }
      }
      aircraft: {
        Row: {
          id: string
          registration: string
          model: string
          status: 'In Flight' | 'On Ground' | 'Maintenance' | 'Out of Service'
          location: string
          next_maintenance: string
          flight_hours: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          registration: string
          model: string
          status?: 'In Flight' | 'On Ground' | 'Maintenance' | 'Out of Service'
          location: string
          next_maintenance: string
          flight_hours: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          registration?: string
          model?: string
          status?: 'In Flight' | 'On Ground' | 'Maintenance' | 'Out of Service'
          location?: string
          next_maintenance?: string
          flight_hours?: number
          updated_at?: string
        }
      }
      emirates_crew: {
        Row: {
          id: string
          name: string
          position: string
          status: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
          region: string
          fatigue_level: number
          next_duty: string
          rest_compliance: boolean
          sleep_quality?: number
          heart_rate?: number
          live_heart_rate?: number
          sleep_hours?: number
          stress_level?: number
          wellness_score?: number
          last_medical_check?: string
          experience?: string
          certifications?: string[]
          location?: string
          phone?: string
          email?: string
          emergency_contact?: string
          current_flight?: string
          flight_hours?: number
          duty_hours?: number
          rest_period_start?: string
          rest_period_end?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          position: string
          status?: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
          region: string
          fatigue_level?: number
          next_duty?: string
          rest_compliance?: boolean
          sleep_quality?: number
          heart_rate?: number
          live_heart_rate?: number
          sleep_hours?: number
          stress_level?: number
          wellness_score?: number
          last_medical_check?: string
          experience?: string
          certifications?: string[]
          location?: string
          phone?: string
          email?: string
          emergency_contact?: string
          current_flight?: string
          flight_hours?: number
          duty_hours?: number
          rest_period_start?: string
          rest_period_end?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          position?: string
          status?: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
          region?: string
          fatigue_level?: number
          next_duty?: string
          rest_compliance?: boolean
          sleep_quality?: number
          heart_rate?: number
          live_heart_rate?: number
          sleep_hours?: number
          stress_level?: number
          wellness_score?: number
          last_medical_check?: string
          experience?: string
          certifications?: string[]
          location?: string
          phone?: string
          email?: string
          emergency_contact?: string
          current_flight?: string
          flight_hours?: number
          duty_hours?: number
          rest_period_start?: string
          rest_period_end?: string
          updated_at?: string
        }
      }
    }
  }
}