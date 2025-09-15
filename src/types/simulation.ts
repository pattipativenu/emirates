export interface SimulationSetup {
  crew: {
    totalCrew: number
    availableCrew: number
    fatigueThreshold: number
    complianceLevel: string
  }
  aircraft: {
    totalAircraft: number
    availableAircraft: number
    maintenanceScheduled: number
    utilizationTarget: number
  }
  schedule: {
    totalFlights: number
    peakHours: string
    bufferTime: number
    criticalRoutes: string[]
  }
  station: {
    gates: number
    groundCrew: number
    capacity: number
    weatherConditions: string
  }
}

export interface RiskAssessment {
  scheduleIntegrity: 'high' | 'medium' | 'low'
  crewCompliance: 'high' | 'medium' | 'low'
  passengerDisruption: 'high' | 'medium' | 'low'
  passengerDistribution: 'high' | 'medium' | 'low'
  operationalCost: 'high' | 'medium' | 'low'
}

export interface SimulationResults {
  delayReduction: number
  costSavings: number
  crewLegality: number
  aircraftUtilization: number
  timelineImpact: Array<{ time: string; impact: number; cost: number }>
  crewImpact: Array<{ name: string; value: number; color: string }>
  affectedFlights: Array<{ flight: string; delay: number; passengers: number }>
}

export type RiskLevel = 'high' | 'medium' | 'low'