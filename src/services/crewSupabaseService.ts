import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'

// Type aliases for easier use
type EmiratesCrewRow = Database['public']['Tables']['emirates_crew']['Row']
type EmiratesCrewUpdate = Database['public']['Tables']['emirates_crew']['Update']

// Enhanced CrewMember interface matching our design
export interface CrewMember {
  id: string
  name: string
  position: string
  status: 'Available' | 'On Duty' | 'Rest' | 'Unavailable'
  region: string
  fatigueLevel: number
  nextDuty: Date
  restCompliance: boolean
  // Enhanced wellness data
  sleepQuality?: number
  heartRate?: number
  liveHeartRate?: number
  sleepHours?: number
  stressLevel?: number
  wellnessScore?: number
  lastMedicalCheck?: Date
  // Additional crew information
  experience?: string
  certifications?: string[]
  location?: string
  contactInfo?: {
    phone?: string
    email?: string
    emergencyContact?: string
  }
  // Operational data
  currentFlight?: string
  flightHours?: number
  dutyHours?: number
  restPeriodStart?: Date
  restPeriodEnd?: Date
}

export interface CrewFilter {
  regions?: string[]
  statuses?: string[]
  positions?: string[]
  fatigueThreshold?: number
  wellnessThreshold?: number
}

export interface CrewWellnessMetrics {
  sleepQuality: number
  heartRate: number
  liveHeartRate: number
  stressLevel: number
  fatigueLevel: number
  wellnessScore: number
  lastUpdated: Date
  trends?: {
    sleepTrend: 'improving' | 'declining' | 'stable'
    heartRateTrend: 'improving' | 'declining' | 'stable'
    stressTrend: 'improving' | 'declining' | 'stable'
  }
}

export interface RegionSummary {
  region: string
  totalCrew: number
  availableCrew: number
  onDutyCrew: number
  restingCrew: number
  unavailableCrew: number
  averageWellness: number
  averageFatigue: number
}

export interface AirportData {
  code: string
  name: string
  city: string
  crewAvailable: number
  crewOnDuty: number
  crewRest: number
  crewTotal: number
  passengerFlow: {
    arrivals: number
    departures: number
    transit: number
    total: number
  }
  flightStatus: {
    onTime: number
    delayed: number
    cancelled: number
    total: number
  }
  status: 'busy' | 'normal' | 'quiet'
  avgDelay: number
}

export class CrewSupabaseService {
  // Test function to read all rows using the exact API format you specified
  static async getAllEmiratesCrewRows(): Promise<any[]> {
    try {
      let { data: emirates_crew, error } = await supabase.from('emirates_crew').select('*')

      if (error) {
        console.error('Error fetching all emirates_crew rows:', error)
        return []
      }

      return emirates_crew || []
    } catch (error) {
      console.error('Error in getAllEmiratesCrewRows:', error)
      return []
    }
  }

  // Transform database row to CrewMember interface
  private static transformCrewData(row: EmiratesCrewRow): CrewMember {
    return {
      id: row.id,
      name: row.name,
      position: row.position,
      status: row.status,
      region: row.region,
      fatigueLevel: row.fatigue_level,
      nextDuty: new Date(row.next_duty),
      restCompliance: row.rest_compliance,
      sleepQuality: row.sleep_quality || undefined,
      heartRate: row.heart_rate || undefined,
      liveHeartRate: row.live_heart_rate || undefined,
      sleepHours: row.sleep_hours || undefined,
      stressLevel: row.stress_level || undefined,
      wellnessScore: row.wellness_score || undefined,
      lastMedicalCheck: row.last_medical_check ? new Date(row.last_medical_check) : undefined,
      experience: row.experience || undefined,
      certifications: row.certifications || [],
      location: row.location || undefined,
      contactInfo: {
        phone: row.phone || undefined,
        email: row.email || undefined,
        emergencyContact: row.emergency_contact || undefined,
      },
      currentFlight: row.current_flight || undefined,
      flightHours: row.flight_hours || undefined,
      dutyHours: row.duty_hours || undefined,
      restPeriodStart: row.rest_period_start ? new Date(row.rest_period_start) : undefined,
      restPeriodEnd: row.rest_period_end ? new Date(row.rest_period_end) : undefined,
    }
  }

  // Generate sample crew data for demonstration
  private static generateSampleCrewData(): CrewMember[] {
    const regions = ['Germany', 'Australia', 'India', 'United Kingdom', 'United States', 'UAE', 'Singapore', 'South Africa']
    const positions = ['Captain', 'First Officer', 'Flight Engineer', 'Cabin Crew Manager', 'Flight Attendant', 'Purser']
    const statuses: Array<'Available' | 'On Duty' | 'Rest' | 'Unavailable'> = ['Available', 'On Duty', 'Rest', 'Unavailable']
    const locations = {
      'Germany': ['Frankfurt', 'Munich', 'Berlin', 'Hamburg', 'Düsseldorf'],
      'Australia': ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
      'India': ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'],
      'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Glasgow', 'Edinburgh'],
      'United States': ['New York', 'Los Angeles', 'Chicago', 'Miami', 'San Francisco'],
      'UAE': ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Fujairah'],
      'Singapore': ['Singapore', 'Changi', 'Jurong', 'Woodlands', 'Tampines'],
      'South Africa': ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria', 'Port Elizabeth']
    }

    const sampleCrew: CrewMember[] = []
    let idCounter = 1

    regions.forEach(region => {
      const crewCount = Math.floor(Math.random() * 15) + 10 // 10-24 crew per region
      const regionLocations = locations[region as keyof typeof locations] || [region]

      for (let i = 0; i < crewCount; i++) {
        const firstName = this.getRandomName()
        const lastName = this.getRandomSurname()
        const name = `${firstName} ${lastName}`
        const position = positions[Math.floor(Math.random() * positions.length)]
        const status = statuses[Math.floor(Math.random() * statuses.length)]
        const location = regionLocations[Math.floor(Math.random() * regionLocations.length)]

        sampleCrew.push({
          id: `crew_${idCounter++}`,
          name,
          position,
          status,
          region,
          fatigueLevel: Math.floor(Math.random() * 80) + 10, // 10-90%
          nextDuty: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000), // Next 7 days
          restCompliance: Math.random() > 0.1, // 90% compliance rate
          sleepQuality: Math.floor(Math.random() * 40) + 60, // 60-100%
          heartRate: Math.floor(Math.random() * 40) + 60, // 60-100 bpm
          liveHeartRate: Math.floor(Math.random() * 40) + 60, // 60-100 bpm
          sleepHours: Math.floor(Math.random() * 4) + 6, // 6-10 hours
          stressLevel: Math.floor(Math.random() * 60) + 20, // 20-80%
          wellnessScore: Math.floor(Math.random() * 30) + 70, // 70-100%
          experience: `${Math.floor(Math.random() * 15) + 2} years`,
          location,
          currentFlight: Math.random() > 0.6 ? `EK${Math.floor(Math.random() * 900) + 100}` : undefined,
          flightHours: Math.floor(Math.random() * 200) + 50,
          dutyHours: Math.floor(Math.random() * 12) + 4,
          certifications: this.getRandomCertifications(position),
          contactInfo: {
            phone: `+${Math.floor(Math.random() * 99) + 1}-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@emirates.com`
          }
        })
      }
    })

    return sampleCrew
  }

  private static getRandomName(): string {
    const names = [
      'Ahmed', 'Sarah', 'Mohammed', 'Fatima', 'Ali', 'Aisha', 'Omar', 'Layla',
      'John', 'Emma', 'Michael', 'Olivia', 'William', 'Sophia', 'James', 'Isabella',
      'Raj', 'Priya', 'Arjun', 'Ananya', 'Vikram', 'Kavya', 'Rohit', 'Meera',
      'Hans', 'Greta', 'Klaus', 'Ingrid', 'Franz', 'Heidi', 'Wolfgang', 'Ursula',
      'Liam', 'Charlotte', 'Noah', 'Amelia', 'Oliver', 'Harper', 'Elijah', 'Evelyn',
      'Wei', 'Li', 'Chen', 'Wang', 'Zhang', 'Liu', 'Yang', 'Huang'
    ]
    return names[Math.floor(Math.random() * names.length)]
  }

  private static getRandomSurname(): string {
    const surnames = [
      'Al-Rashid', 'Al-Zahra', 'Al-Mansouri', 'Al-Qasimi', 'Al-Maktoum', 'Al-Nahyan',
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Agarwal', 'Jain', 'Mehta',
      'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker',
      'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris',
      'Tan', 'Lim', 'Lee', 'Wong', 'Ng', 'Ong', 'Teo', 'Goh'
    ]
    return surnames[Math.floor(Math.random() * surnames.length)]
  }

  private static getRandomCertifications(position: string): string[] {
    const certificationsByPosition = {
      'Captain': ['ATPL', 'A380 Type Rating', 'B777 Type Rating', 'ICAO Level 6', 'CRM'],
      'First Officer': ['CPL', 'A380 Type Rating', 'B777 Type Rating', 'ICAO Level 5', 'CRM'],
      'Flight Engineer': ['Flight Engineer License', 'A380 Systems', 'B777 Systems', 'ICAO Level 5'],
      'Cabin Crew Manager': ['Cabin Crew License', 'Safety Management', 'First Aid', 'Fire Fighting'],
      'Flight Attendant': ['Cabin Crew License', 'First Aid', 'CPR', 'Emergency Procedures'],
      'Purser': ['Senior Cabin Crew License', 'Leadership Training', 'First Aid', 'Fire Fighting']
    }

    const baseCerts = certificationsByPosition[position as keyof typeof certificationsByPosition] || ['Basic Training']
    const additionalCerts = ['Dangerous Goods', 'Security Training', 'Customer Service Excellence']

    // Add some random additional certifications
    const result = [...baseCerts]
    additionalCerts.forEach(cert => {
      if (Math.random() > 0.6) {
        result.push(cert)
      }
    })

    return result
  }

  // Fetch all crew members with optional filtering
  static async getAllCrewMembers(filters?: CrewFilter): Promise<CrewMember[]> {
    try {
      let { data: emirates_crew, error } = await supabase.from('emirates_crew').select('*')

      if (error) {
        console.error('Error fetching crew members:', error)
        throw new Error(`Failed to fetch crew members: ${error.message}`)
      }

      let crewMembers: CrewMember[]

      if (!emirates_crew || emirates_crew.length === 0) {
        console.warn('No crew members found in Supabase database, using sample data')
        crewMembers = this.generateSampleCrewData()
      } else {
        // Transform the data
        crewMembers = emirates_crew.map(this.transformCrewData)
      }

      // Apply filters if provided
      if (filters?.regions && filters.regions.length > 0) {
        crewMembers = crewMembers.filter(crew => filters.regions!.includes(crew.region))
      }

      if (filters?.statuses && filters.statuses.length > 0) {
        crewMembers = crewMembers.filter(crew => filters.statuses!.includes(crew.status))
      }

      if (filters?.positions && filters.positions.length > 0) {
        crewMembers = crewMembers.filter(crew => filters.positions!.includes(crew.position))
      }

      if (filters?.fatigueThreshold !== undefined) {
        crewMembers = crewMembers.filter(crew => crew.fatigueLevel <= filters.fatigueThreshold!)
      }

      if (filters?.wellnessThreshold !== undefined) {
        crewMembers = crewMembers.filter(crew => (crew.wellnessScore || 0) >= filters.wellnessThreshold!)
      }

      return crewMembers.sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
      console.error('Error in getAllCrewMembers:', error)
      // Return sample data as fallback
      let crewMembers = this.generateSampleCrewData()

      // Apply filters to sample data
      if (filters?.regions && filters.regions.length > 0) {
        crewMembers = crewMembers.filter(crew => filters.regions!.includes(crew.region))
      }

      if (filters?.statuses && filters.statuses.length > 0) {
        crewMembers = crewMembers.filter(crew => filters.statuses!.includes(crew.status))
      }

      return crewMembers.sort((a, b) => a.name.localeCompare(b.name))
    }
  }

  // Fetch crew members by region
  static async getCrewByRegion(region: string): Promise<CrewMember[]> {
    try {
      const { data, error } = await supabase
        .from('emirates_crew')
        .select('*')
        .eq('region', region)
        .order('name')

      if (error) {
        console.error('Error fetching crew by region:', error)
        throw new Error(`Failed to fetch crew for region ${region}: ${error.message}`)
      }

      return data?.map(this.transformCrewData) || []
    } catch (error) {
      console.error('Error in getCrewByRegion:', error)
      throw error
    }
  }

  // Fetch crew member details including wellness data
  static async getCrewMemberDetails(id: string): Promise<CrewMember | null> {
    try {
      const { data, error } = await supabase
        .from('emirates_crew')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          // No crew member found
          return null
        }
        console.error('Error fetching crew member details:', error)
        throw new Error(`Failed to fetch crew member details: ${error.message}`)
      }

      return data ? this.transformCrewData(data) : null
    } catch (error) {
      console.error('Error in getCrewMemberDetails:', error)
      throw error
    }
  }

  // Update crew wellness data
  static async updateCrewWellness(id: string, wellness: Partial<CrewWellnessMetrics>): Promise<void> {
    try {
      const updateData: Partial<EmiratesCrewUpdate> = {}

      if (wellness.sleepQuality !== undefined) updateData.sleep_quality = wellness.sleepQuality
      if (wellness.heartRate !== undefined) updateData.heart_rate = wellness.heartRate
      if (wellness.liveHeartRate !== undefined) updateData.live_heart_rate = wellness.liveHeartRate
      if (wellness.stressLevel !== undefined) updateData.stress_level = wellness.stressLevel
      if (wellness.fatigueLevel !== undefined) updateData.fatigue_level = wellness.fatigueLevel
      if (wellness.wellnessScore !== undefined) updateData.wellness_score = wellness.wellnessScore

      const { error } = await supabase
        .from('emirates_crew')
        .update(updateData)
        .eq('id', id)

      if (error) {
        console.error('Error updating crew wellness:', error)
        throw new Error(`Failed to update crew wellness: ${error.message}`)
      }
    } catch (error) {
      console.error('Error in updateCrewWellness:', error)
      throw error
    }
  }

  // Subscribe to real-time crew data updates
  static subscribeToCrewUpdates(callback: (crew: CrewMember) => void): () => void {
    const subscription = supabase
      .channel('emirates_crew_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'emirates_crew',
        },
        (payload) => {
          if (payload.new) {
            const crewMember = this.transformCrewData(payload.new as EmiratesCrewRow)
            callback(crewMember)
          }
        }
      )
      .subscribe()

    // Return unsubscribe function
    return () => {
      supabase.removeChannel(subscription)
    }
  }

  // Get airport data for a specific region
  static async getRegionAirportData(region: string): Promise<AirportData[]> {
    const regionAirports = {
      'Germany': [
        { code: 'FRA', name: 'Frankfurt am Main', city: 'Frankfurt' },
        { code: 'MUC', name: 'Munich', city: 'Munich' },
        { code: 'DUS', name: 'Düsseldorf', city: 'Düsseldorf' },
        { code: 'HAM', name: 'Hamburg', city: 'Hamburg' }
      ],
      'Australia': [
        { code: 'SYD', name: 'Kingsford Smith', city: 'Sydney' },
        { code: 'MEL', name: 'Melbourne', city: 'Melbourne' },
        { code: 'BNE', name: 'Brisbane', city: 'Brisbane' },
        { code: 'PER', name: 'Perth', city: 'Perth' },
        { code: 'ADL', name: 'Adelaide', city: 'Adelaide' }
      ],
      'India': [
        { code: 'DEL', name: 'Indira Gandhi International', city: 'Delhi' },
        { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai' },
        { code: 'BLR', name: 'Kempegowda International', city: 'Bengaluru' },
        { code: 'MAA', name: 'Chennai International', city: 'Chennai' },
        { code: 'HYD', name: 'Rajiv Gandhi International', city: 'Hyderabad' },
        { code: 'COK', name: 'Cochin International', city: 'Kochi' },
        { code: 'CCU', name: 'Netaji Subhas Chandra Bose International', city: 'Kolkata' },
        { code: 'AMD', name: 'Sardar Vallabhbhai Patel International', city: 'Ahmedabad' },
        { code: 'TRV', name: 'Trivandrum International', city: 'Thiruvananthapuram' }
      ],
      'United Kingdom': [
        { code: 'LHR', name: 'Heathrow', city: 'London' },
        { code: 'LGW', name: 'Gatwick', city: 'London' },
        { code: 'STN', name: 'Stansted', city: 'London' },
        { code: 'MAN', name: 'Manchester', city: 'Manchester' },
        { code: 'BHX', name: 'Birmingham', city: 'Birmingham' },
        { code: 'GLA', name: 'Glasgow', city: 'Glasgow' },
        { code: 'NCL', name: 'Newcastle', city: 'Newcastle' },
        { code: 'EDI', name: 'Edinburgh', city: 'Edinburgh' }
      ],
      'United States': [
        { code: 'JFK', name: 'John F. Kennedy International', city: 'New York' },
        { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles' },
        { code: 'SFO', name: 'San Francisco International', city: 'San Francisco' },
        { code: 'ORD', name: "O'Hare International", city: 'Chicago' },
        { code: 'BOS', name: 'Logan International', city: 'Boston' },
        { code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas' },
        { code: 'IAH', name: 'George Bush Intercontinental', city: 'Houston' },
        { code: 'MIA', name: 'Miami International', city: 'Miami' },
        { code: 'MCO', name: 'Orlando International', city: 'Orlando' },
        { code: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle' },
        { code: 'IAD', name: 'Washington Dulles International', city: 'Washington, D.C.' },
        { code: 'EWR', name: 'Newark Liberty International', city: 'Newark' }
      ],
      'UAE': [
        { code: 'DXB', name: 'Dubai International', city: 'Dubai' },
        { code: 'AUH', name: 'Abu Dhabi International', city: 'Abu Dhabi' },
        { code: 'SHJ', name: 'Sharjah International', city: 'Sharjah' },
        { code: 'AAN', name: 'Al Ain International', city: 'Al Ain' },
        { code: 'DWC', name: 'Al Maktoum International', city: 'Dubai' }
      ],
      'Singapore': [
        { code: 'SIN', name: 'Singapore Changi', city: 'Singapore' },
        { code: 'XSP', name: 'Seletar', city: 'Singapore' },
        { code: 'QPG', name: 'Paya Lebar', city: 'Singapore' }
      ],
      'South Africa': [
        { code: 'JNB', name: 'O.R. Tambo International', city: 'Johannesburg' },
        { code: 'CPT', name: 'Cape Town International', city: 'Cape Town' },
        { code: 'DUR', name: 'King Shaka International', city: 'Durban' }
      ]
    }

    const airports = regionAirports[region as keyof typeof regionAirports] || []

    return airports.map(airport => {
      // Generate realistic data for each airport
      const crewTotal = Math.floor(Math.random() * 200) + 100 // 100-300 crew
      const crewAvailable = Math.floor(crewTotal * (0.3 + Math.random() * 0.3)) // 30-60%
      const crewOnDuty = Math.floor(crewTotal * (0.2 + Math.random() * 0.3)) // 20-50%
      const crewRest = crewTotal - crewAvailable - crewOnDuty

      const passengerTotal = Math.floor(Math.random() * 15000) + 5000 // 5k-20k passengers
      const arrivals = Math.floor(passengerTotal * (0.4 + Math.random() * 0.2)) // 40-60%
      const departures = Math.floor(passengerTotal * (0.3 + Math.random() * 0.2)) // 30-50%
      const transit = passengerTotal - arrivals - departures

      const flightTotal = Math.floor(Math.random() * 50) + 20 // 20-70 flights
      const onTime = Math.floor(flightTotal * (0.6 + Math.random() * 0.3)) // 60-90%
      const delayed = Math.floor(flightTotal * (0.05 + Math.random() * 0.25)) // 5-30%
      const cancelled = flightTotal - onTime - delayed

      const avgDelay = Math.floor(Math.random() * 30) + 5 // 5-35 minutes
      const status: 'busy' | 'normal' | 'quiet' =
        avgDelay > 25 ? 'busy' : avgDelay > 15 ? 'normal' : 'quiet'

      return {
        code: airport.code,
        name: airport.name,
        city: airport.city,
        crewAvailable,
        crewOnDuty,
        crewRest,
        crewTotal,
        passengerFlow: {
          arrivals,
          departures,
          transit,
          total: passengerTotal
        },
        flightStatus: {
          onTime,
          delayed,
          cancelled,
          total: flightTotal
        },
        status,
        avgDelay
      }
    })
  }

  // Get regional summary statistics
  static async getRegionalSummary(): Promise<RegionSummary[]> {
    try {
      // Get all crew members to calculate regional summaries
      const allCrewMembers = await this.getAllCrewMembers()

      if (allCrewMembers.length === 0) {
        console.warn('No crew data found for regional summary, generating sample data')
        // Return sample regional data based on realistic regions
        return [
          {
            region: 'Germany',
            totalCrew: 18,
            availableCrew: 6,
            onDutyCrew: 8,
            restingCrew: 3,
            unavailableCrew: 1,
            averageWellness: 84.2,
            averageFatigue: 32.5
          },
          {
            region: 'Australia',
            totalCrew: 15,
            availableCrew: 5,
            onDutyCrew: 7,
            restingCrew: 2,
            unavailableCrew: 1,
            averageWellness: 87.1,
            averageFatigue: 28.9
          },
          {
            region: 'India',
            totalCrew: 22,
            availableCrew: 8,
            onDutyCrew: 10,
            restingCrew: 3,
            unavailableCrew: 1,
            averageWellness: 81.7,
            averageFatigue: 36.2
          },
          {
            region: 'United Kingdom',
            totalCrew: 16,
            availableCrew: 5,
            onDutyCrew: 8,
            restingCrew: 2,
            unavailableCrew: 1,
            averageWellness: 85.8,
            averageFatigue: 31.4
          },
          {
            region: 'United States',
            totalCrew: 19,
            availableCrew: 7,
            onDutyCrew: 9,
            restingCrew: 2,
            unavailableCrew: 1,
            averageWellness: 83.5,
            averageFatigue: 33.8
          },
          {
            region: 'UAE',
            totalCrew: 24,
            availableCrew: 9,
            onDutyCrew: 11,
            restingCrew: 3,
            unavailableCrew: 1,
            averageWellness: 86.3,
            averageFatigue: 30.1
          },
          {
            region: 'Singapore',
            totalCrew: 14,
            availableCrew: 5,
            onDutyCrew: 6,
            restingCrew: 2,
            unavailableCrew: 1,
            averageWellness: 88.2,
            averageFatigue: 27.6
          },
          {
            region: 'South Africa',
            totalCrew: 13,
            availableCrew: 4,
            onDutyCrew: 6,
            restingCrew: 2,
            unavailableCrew: 1,
            averageWellness: 82.9,
            averageFatigue: 34.7
          }
        ]
      }

      // Group by region and calculate statistics
      const regionMap = new Map<string, {
        total: number
        available: number
        onDuty: number
        resting: number
        unavailable: number
        wellnessScores: number[]
        fatigueLevels: number[]
      }>()

      allCrewMembers.forEach((crew) => {
        const region = crew.region
        if (!regionMap.has(region)) {
          regionMap.set(region, {
            total: 0,
            available: 0,
            onDuty: 0,
            resting: 0,
            unavailable: 0,
            wellnessScores: [],
            fatigueLevels: [],
          })
        }

        const stats = regionMap.get(region)!
        stats.total++

        switch (crew.status) {
          case 'Available':
            stats.available++
            break
          case 'On Duty':
            stats.onDuty++
            break
          case 'Rest':
            stats.resting++
            break
          case 'Unavailable':
            stats.unavailable++
            break
        }

        if (crew.wellnessScore) {
          stats.wellnessScores.push(crew.wellnessScore)
        }
        stats.fatigueLevels.push(crew.fatigueLevel)
      })

      // Convert to RegionSummary array
      return Array.from(regionMap.entries()).map(([region, stats]) => ({
        region,
        totalCrew: stats.total,
        availableCrew: stats.available,
        onDutyCrew: stats.onDuty,
        restingCrew: stats.resting,
        unavailableCrew: stats.unavailable,
        averageWellness: stats.wellnessScores.length > 0
          ? stats.wellnessScores.reduce((a, b) => a + b, 0) / stats.wellnessScores.length
          : 75 + Math.random() * 20, // Fallback with realistic range
        averageFatigue: stats.fatigueLevels.length > 0
          ? stats.fatigueLevels.reduce((a, b) => a + b, 0) / stats.fatigueLevels.length
          : 25 + Math.random() * 30, // Fallback with realistic range
      }))
    } catch (error) {
      console.error('Error in getRegionalSummary:', error)
      throw error
    }
  }

  // Get available regions
  static async getAvailableRegions(): Promise<string[]> {
    try {
      let { data: emirates_crew, error } = await supabase
        .from('emirates_crew')
        .select('region')
        .order('region')

      if (error) {
        console.error('Error fetching available regions:', error)
        throw new Error(`Failed to fetch regions: ${error.message}`)
      }

      // Get unique regions from database
      const uniqueRegions = [...new Set(emirates_crew?.map(row => row.region) || [])]
      const filteredRegions = uniqueRegions.filter(region => region) // Filter out any null/undefined values

      // If no regions found in database, return realistic Emirates regions
      if (filteredRegions.length === 0) {
        console.warn('No regions found in database, returning default Emirates regions')
        return [
          'Germany',
          'Australia',
          'India',
          'United Kingdom',
          'United States',
          'UAE',
          'Singapore',
          'South Africa'
        ]
      }

      return filteredRegions
    } catch (error) {
      console.error('Error in getAvailableRegions:', error)
      // Return realistic regions as fallback
      return [
        'Germany',
        'Australia',
        'India',
        'United Kingdom',
        'United States',
        'UAE',
        'Singapore',
        'South Africa'
      ]
    }
  }

  // Get crew wellness metrics for a specific crew member
  static async getCrewWellnessMetrics(id: string): Promise<CrewWellnessMetrics | null> {
    try {
      const crewMember = await this.getCrewMemberDetails(id)
      if (!crewMember) return null

      return {
        sleepQuality: crewMember.sleepQuality || 0,
        heartRate: crewMember.heartRate || 0,
        liveHeartRate: crewMember.liveHeartRate || 0,
        stressLevel: crewMember.stressLevel || 0,
        fatigueLevel: crewMember.fatigueLevel,
        wellnessScore: crewMember.wellnessScore || 0,
        lastUpdated: new Date(),
        // TODO: Implement trends calculation based on historical data
        trends: {
          sleepTrend: 'stable',
          heartRateTrend: 'stable',
          stressTrend: 'stable',
        },
      }
    } catch (error) {
      console.error('Error in getCrewWellnessMetrics:', error)
      throw error
    }
  }
}