import * as XLSX from 'xlsx'
import { supabase } from '@/lib/supabase'

export interface ExcelCrewData {
  name?: string
  email?: string
  position?: string
  region?: string
  status?: string
  experience?: string
  certifications?: string
  phone?: string
  emergency_contact?: string
  location?: string
  fatigue_level?: number
  sleep_quality?: number
  heart_rate?: number
  live_heart_rate?: number
  sleep_hours?: number
  stress_level?: number
  wellness_score?: number
  current_flight?: string
  flight_hours?: number
  duty_hours?: number
  rest_compliance?: boolean
  next_duty?: string
  rest_period_start?: string
  rest_period_end?: string
  last_medical_check?: string
}

export class DataImportService {
  // Parse Excel file and return crew data
  static parseExcelFile(file: File): Promise<ExcelCrewData[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer)
          const workbook = XLSX.read(data, { type: 'array' })

          // Get the first worksheet
          const worksheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[worksheetName]

          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: null
          }) as any[][]

          if (jsonData.length < 2) {
            throw new Error('Excel file must have at least a header row and one data row')
          }

          // Get headers from first row
          const headers = jsonData[0].map((header: any) =>
            String(header).toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
          )

          // Convert rows to objects
          const crewData: ExcelCrewData[] = []

          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i]
            const crewMember: ExcelCrewData = {}

            headers.forEach((header: string, index: number) => {
              const value = row[index]
              if (value !== null && value !== undefined && value !== '') {
                // Map common header variations to standard fields
                const mappedHeader = this.mapHeaderToField(header)
                if (mappedHeader) {
                  (crewMember as any)[mappedHeader] = this.parseValue(mappedHeader, value)
                }
              }
            })

            // Only add if we have at least a name
            if (crewMember.name) {
              crewData.push(crewMember)
            }
          }

          resolve(crewData)
        } catch (error) {
          reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`))
        }
      }

      reader.onerror = () => {
        reject(new Error('Failed to read file'))
      }

      reader.readAsArrayBuffer(file)
    })
  }

  // Map various header names to standard field names
  private static mapHeaderToField(header: string): string | null {
    const mappings: Record<string, string> = {
      // Name variations
      'name': 'name',
      'full_name': 'name',
      'crew_name': 'name',
      'employee_name': 'name',

      // Email variations
      'email': 'email',
      'email_address': 'email',
      'email_id': 'email',
      'e_mail': 'email',

      // Position variations
      'position': 'position',
      'role': 'position',
      'job_title': 'position',
      'designation': 'position',
      'rank': 'position',

      // Region variations
      'region': 'region',
      'base': 'region',
      'location': 'region',
      'hub': 'region',
      'station': 'region',

      // Status variations
      'status': 'status',
      'availability': 'status',
      'current_status': 'status',

      // Experience variations
      'experience': 'experience',
      'years_of_experience': 'experience',
      'service_years': 'experience',

      // Contact variations
      'phone': 'phone',
      'phone_number': 'phone',
      'mobile': 'phone',
      'contact_number': 'phone',

      'emergency_contact': 'emergency_contact',
      'emergency_phone': 'emergency_contact',
      'emergency_number': 'emergency_contact',

      // Certifications
      'certifications': 'certifications',
      'certificates': 'certifications',
      'qualifications': 'certifications',
      'aircraft_types': 'certifications',

      // Wellness data
      'fatigue_level': 'fatigue_level',
      'fatigue': 'fatigue_level',
      'tiredness': 'fatigue_level',

      'sleep_quality': 'sleep_quality',
      'sleep_score': 'sleep_quality',

      'heart_rate': 'heart_rate',
      'hr': 'heart_rate',
      'resting_heart_rate': 'heart_rate',

      'live_heart_rate': 'live_heart_rate',
      'current_heart_rate': 'live_heart_rate',

      'sleep_hours': 'sleep_hours',
      'hours_of_sleep': 'sleep_hours',

      'stress_level': 'stress_level',
      'stress': 'stress_level',
      'stress_score': 'stress_level',

      'wellness_score': 'wellness_score',
      'wellness': 'wellness_score',
      'health_score': 'wellness_score',

      // Operational data
      'current_flight': 'current_flight',
      'flight': 'current_flight',
      'flight_number': 'current_flight',

      'flight_hours': 'flight_hours',
      'total_flight_hours': 'flight_hours',

      'duty_hours': 'duty_hours',
      'current_duty_hours': 'duty_hours',

      'rest_compliance': 'rest_compliance',
      'compliant': 'rest_compliance',

      'next_duty': 'next_duty',
      'next_duty_time': 'next_duty',

      'rest_period_start': 'rest_period_start',
      'rest_start': 'rest_period_start',

      'rest_period_end': 'rest_period_end',
      'rest_end': 'rest_period_end',

      'last_medical_check': 'last_medical_check',
      'medical_check': 'last_medical_check',
      'last_medical': 'last_medical_check'
    }

    return mappings[header] || null
  }

  // Parse and convert values to appropriate types
  private static parseValue(field: string, value: any): any {
    if (value === null || value === undefined || value === '') {
      return null
    }

    const stringValue = String(value).trim()

    switch (field) {
      case 'fatigue_level':
      case 'sleep_quality':
      case 'heart_rate':
      case 'live_heart_rate':
      case 'sleep_hours':
      case 'stress_level':
      case 'wellness_score':
      case 'flight_hours':
      case 'duty_hours':
        const numValue = parseFloat(stringValue)
        return isNaN(numValue) ? null : numValue

      case 'rest_compliance':
        const lowerValue = stringValue.toLowerCase()
        return lowerValue === 'true' || lowerValue === 'yes' || lowerValue === '1' || lowerValue === 'compliant'

      case 'certifications':
        // Split by common delimiters
        return stringValue.split(/[,;|]/).map(cert => cert.trim()).filter(cert => cert.length > 0)

      case 'next_duty':
      case 'rest_period_start':
      case 'rest_period_end':
      case 'last_medical_check':
        // Try to parse as date
        const date = new Date(stringValue)
        return isNaN(date.getTime()) ? null : date.toISOString()

      case 'status':
        // Normalize status values
        const statusMap: Record<string, string> = {
          'available': 'Available',
          'on_duty': 'On Duty',
          'onduty': 'On Duty',
          'duty': 'On Duty',
          'rest': 'Rest',
          'resting': 'Rest',
          'rest_period': 'Rest',
          'unavailable': 'Unavailable',
          'off_duty': 'Unavailable',
          'sick': 'Unavailable',
          'leave': 'Unavailable'
        }
        return statusMap[stringValue.toLowerCase()] || stringValue

      default:
        return stringValue
    }
  }

  // Import crew data to Supabase
  static async importCrewData(crewData: ExcelCrewData[]): Promise<{ success: number; errors: string[] }> {
    const errors: string[] = []
    let success = 0

    // Process in batches to avoid overwhelming the database
    const batchSize = 50
    const batches = []

    for (let i = 0; i < crewData.length; i += batchSize) {
      batches.push(crewData.slice(i, i + batchSize))
    }

    for (const batch of batches) {
      try {
        const transformedBatch = batch.map(crew => this.transformForSupabase(crew))

        const { error } = await supabase
          .from('emirates_crew')
          .upsert(transformedBatch, {
            onConflict: 'id',
            ignoreDuplicates: false
          })

        if (error) {
          errors.push(`Batch error: ${error.message}`)
        } else {
          success += batch.length
        }
      } catch (error) {
        errors.push(`Batch processing error: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return { success, errors }
  }

  // Transform Excel data to match Supabase schema
  private static transformForSupabase(crew: ExcelCrewData): any {
    // Generate a unique ID if no email is provided
    const id = crew.email || `crew_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
    
    return {
      id,
      name: crew.name || 'Unknown',
      email: crew.email,
      position: crew.position || 'Crew Member',
      region: crew.region || 'Unassigned',
      status: crew.status || 'Available',
      experience: crew.experience,
      certifications: crew.certifications || [],
      phone: crew.phone,
      emergency_contact: crew.emergency_contact,
      location: crew.location,
      fatigue_level: crew.fatigue_level || 0,
      sleep_quality: crew.sleep_quality,
      heart_rate: crew.heart_rate,
      live_heart_rate: crew.live_heart_rate,
      sleep_hours: crew.sleep_hours,
      stress_level: crew.stress_level,
      wellness_score: crew.wellness_score,
      current_flight: crew.current_flight,
      flight_hours: crew.flight_hours,
      duty_hours: crew.duty_hours,
      rest_compliance: crew.rest_compliance !== null ? crew.rest_compliance : true,
      next_duty: crew.next_duty || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Default to 24 hours from now
      rest_period_start: crew.rest_period_start,
      rest_period_end: crew.rest_period_end,
      last_medical_check: crew.last_medical_check
    }
  }

  // Validate crew data before import
  static validateCrewData(crewData: ExcelCrewData[]): { valid: ExcelCrewData[]; invalid: { data: ExcelCrewData; errors: string[] }[] } {
    const valid: ExcelCrewData[] = []
    const invalid: { data: ExcelCrewData; errors: string[] }[] = []

    crewData.forEach(crew => {
      const errors: string[] = []

      // Required fields validation
      if (!crew.name || crew.name.trim().length === 0) {
        errors.push('Name is required')
      }

      // Email validation (if provided)
      if (crew.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(crew.email)) {
        errors.push('Invalid email format')
      }

      // Status validation
      if (crew.status) {
        const validStatuses = ['Available', 'On Duty', 'Rest', 'Unavailable']
        if (!validStatuses.includes(crew.status)) {
          errors.push(`Status must be one of: ${validStatuses.join(', ')}`)
        }
      }

      // Numeric field validation
      if (crew.fatigue_level !== undefined && crew.fatigue_level !== null) {
        if (isNaN(crew.fatigue_level) || crew.fatigue_level < 0 || crew.fatigue_level > 100) {
          errors.push('Fatigue level must be a number between 0 and 100')
        }
      }

      if (crew.sleep_quality !== undefined && crew.sleep_quality !== null) {
        if (isNaN(crew.sleep_quality) || crew.sleep_quality < 0 || crew.sleep_quality > 100) {
          errors.push('Sleep quality must be a number between 0 and 100')
        }
      }

      if (crew.stress_level !== undefined && crew.stress_level !== null) {
        if (isNaN(crew.stress_level) || crew.stress_level < 0 || crew.stress_level > 100) {
          errors.push('Stress level must be a number between 0 and 100')
        }
      }

      if (crew.wellness_score !== undefined && crew.wellness_score !== null) {
        if (isNaN(crew.wellness_score) || crew.wellness_score < 0 || crew.wellness_score > 100) {
          errors.push('Wellness score must be a number between 0 and 100')
        }
      }

      if (crew.heart_rate !== undefined && crew.heart_rate !== null) {
        if (isNaN(crew.heart_rate) || crew.heart_rate < 30 || crew.heart_rate > 220) {
          errors.push('Heart rate must be a number between 30 and 220')
        }
      }

      if (crew.sleep_hours !== undefined && crew.sleep_hours !== null) {
        if (isNaN(crew.sleep_hours) || crew.sleep_hours < 0 || crew.sleep_hours > 24) {
          errors.push('Sleep hours must be a number between 0 and 24')
        }
      }

      if (errors.length === 0) {
        valid.push(crew)
      } else {
        invalid.push({ data: crew, errors })
      }
    })

    return { valid, invalid }
  }
}