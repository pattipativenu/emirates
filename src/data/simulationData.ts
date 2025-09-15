import { SimulationSetup, RiskAssessment, SimulationResults } from '@/types/simulation'

export const defaultSimulationSetup: SimulationSetup = {
  crew: {
    totalCrew: 1240,
    availableCrew: 1180,
    fatigueThreshold: 75,
    complianceLevel: 'high'
  },
  aircraft: {
    totalAircraft: 285,
    availableAircraft: 268,
    maintenanceScheduled: 12,
    utilizationTarget: 85
  },
  schedule: {
    totalFlights: 156,
    peakHours: '06:00-09:00, 18:00-22:00',
    bufferTime: 15,
    criticalRoutes: ['DXB-LHR', 'DXB-JFK', 'DXB-SYD']
  },
  station: {
    gates: 58,
    groundCrew: 420,
    capacity: 95,
    weatherConditions: 'Clear'
  }
}

export const defaultRiskAssessment: RiskAssessment = {
  scheduleIntegrity: 'medium',
  crewCompliance: 'high',
  passengerDisruption: 'low',
  passengerDistribution: 'medium',
  operationalCost: 'medium'
}

export const mockSimulationResults: SimulationResults = {
  delayReduction: 32,
  costSavings: 245000,
  crewLegality: 98,
  aircraftUtilization: 87,
  timelineImpact: [
    { time: '06:00', impact: 15, cost: 12000 },
    { time: '09:00', impact: 28, cost: 22000 },
    { time: '12:00', impact: 35, cost: 28000 },
    { time: '15:00', impact: 42, cost: 35000 },
    { time: '18:00', impact: 55, cost: 45000 },
    { time: '21:00', impact: 38, cost: 31000 },
    { time: '00:00', impact: 18, cost: 15000 }
  ],
  crewImpact: [
    { name: 'Available', value: 85, color: '#10b981' },
    { name: 'On Duty', value: 12, color: '#3b82f6' },
    { name: 'Rest Required', value: 3, color: '#f59e0b' }
  ],
  affectedFlights: [
    { flight: 'EK001', delay: 25, passengers: 380 },
    { flight: 'EK045', delay: 15, passengers: 290 },
    { flight: 'EK128', delay: 35, passengers: 420 },
    { flight: 'EK203', delay: 20, passengers: 315 }
  ]
}

export const timelinePreviewData = [
  { time: '06:00', label: 'Peak Start', description: 'Morning rush begins', color: 'blue' },
  { time: '09:00', label: 'Normal Ops', description: 'Standard operations', color: 'green' },
  { time: '18:00', label: 'Evening Peak', description: 'High traffic period', color: 'yellow' },
  { time: '22:00', label: 'Wind Down', description: 'Operations decrease', color: 'gray' }
]

export const currentStatusData = [
  { label: 'Crew Availability', value: '95%', color: 'green' },
  { label: 'Aircraft Ready', value: '94%', color: 'blue' },
  { label: 'Gate Utilization', value: '87%', color: 'orange' },
  { label: 'Weather Impact', value: 'None', color: 'green' }
]