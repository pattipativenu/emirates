import type { CrewMember } from './crewSupabaseService'

// Mock data for development and testing
export const mockCrewMembers: CrewMember[] = [
  {
    id: '1',
    name: 'Captain Ahmed Al-Rashid',
    position: 'Captain',
    status: 'On Duty',
    region: 'Middle East',
    fatigueLevel: 25,
    nextDuty: new Date('2024-12-09T08:00:00'),
    restCompliance: true,
    sleepQuality: 85,
    heartRate: 72,
    liveHeartRate: 74,
    sleepHours: 8,
    stressLevel: 20,
    wellnessScore: 88,
    experience: '15 years',
    certifications: ['A380', 'B777', 'B787'],
    location: 'DXB Terminal 3',
    contactInfo: {
      phone: '+971-50-123-4567',
      email: 'ahmed.rashid@emirates.com',
      emergencyContact: '+971-50-987-6543'
    },
    currentFlight: 'EK203',
    flightHours: 12500,
    dutyHours: 8
  },
  {
    id: '2',
    name: 'F/O Sarah Johnson',
    position: 'First Officer',
    status: 'Rest',
    region: 'Europe',
    fatigueLevel: 65,
    nextDuty: new Date('2024-12-09T14:00:00'),
    restCompliance: true,
    sleepQuality: 60,
    heartRate: 68,
    liveHeartRate: 70,
    sleepHours: 6,
    stressLevel: 45,
    wellnessScore: 65,
    experience: '8 years',
    certifications: ['B777', 'B787'],
    location: 'Crew Rest Facility',
    contactInfo: {
      phone: '+44-20-123-4567',
      email: 'sarah.johnson@emirates.com',
      emergencyContact: '+44-20-987-6543'
    },
    currentFlight: 'EK405',
    flightHours: 8200,
    dutyHours: 12
  },
  {
    id: '3',
    name: 'Captain Maria Rodriguez',
    position: 'Captain',
    status: 'Available',
    region: 'Americas',
    fatigueLevel: 15,
    nextDuty: new Date('2024-12-09T06:00:00'),
    restCompliance: true,
    sleepQuality: 92,
    heartRate: 65,
    liveHeartRate: 66,
    sleepHours: 9,
    stressLevel: 10,
    wellnessScore: 95,
    experience: '12 years',
    certifications: ['A380', 'A350', 'B777'],
    location: 'Crew Lounge',
    contactInfo: {
      phone: '+1-555-123-4567',
      email: 'maria.rodriguez@emirates.com',
      emergencyContact: '+1-555-987-6543'
    },
    flightHours: 15800,
    dutyHours: 0
  },
  {
    id: '4',
    name: 'F/O James Wilson',
    position: 'First Officer',
    status: 'Unavailable',
    region: 'Asia Pacific',
    fatigueLevel: 85,
    nextDuty: new Date('2024-12-10T10:00:00'),
    restCompliance: false,
    sleepQuality: 40,
    heartRate: 78,
    liveHeartRate: 80,
    sleepHours: 4,
    stressLevel: 70,
    wellnessScore: 45,
    experience: '5 years',
    certifications: ['B787', 'A350'],
    location: 'Medical Check',
    contactInfo: {
      phone: '+61-2-123-4567',
      email: 'james.wilson@emirates.com',
      emergencyContact: '+61-2-987-6543'
    },
    flightHours: 5200,
    dutyHours: 14
  },
  {
    id: '5',
    name: 'Captain Lisa Chen',
    position: 'Captain',
    status: 'On Duty',
    region: 'Asia Pacific',
    fatigueLevel: 40,
    nextDuty: new Date('2024-12-09T22:00:00'),
    restCompliance: true,
    sleepQuality: 75,
    heartRate: 70,
    liveHeartRate: 72,
    sleepHours: 7,
    stressLevel: 30,
    wellnessScore: 78,
    experience: '18 years',
    certifications: ['A380', 'B777', 'A350'],
    location: 'En Route to SYD',
    contactInfo: {
      phone: '+86-138-123-4567',
      email: 'lisa.chen@emirates.com',
      emergencyContact: '+86-138-987-6543'
    },
    currentFlight: 'EK501',
    flightHours: 18900,
    dutyHours: 6
  }
]

export const mockRegions = ['Middle East', 'Europe', 'Americas', 'Asia Pacific']