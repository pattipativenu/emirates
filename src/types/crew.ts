// Crew management and scheduling types

export type CrewStatus = 'Available' | 'On Duty' | 'Rest' | 'Unavailable';
export type CrewPosition = 'Captain' | 'First Officer' | 'Flight Engineer' | 'Cabin Crew' | 'Purser';
export type FatigueLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface CrewMember {
  id: string;
  employeeId: string;
  name: string;
  position: CrewPosition;
  status: CrewStatus;
  fatigueLevel: FatigueLevel;
  fatigueScore: number; // 0-100
  nextDuty: Date;
  lastDuty?: Date;
  restCompliance: boolean;
  hoursWorkedThisWeek: number;
  hoursWorkedThisMonth: number;
  certifications: string[];
  baseStation: string;
  contactInfo: {
    phone: string;
    email: string;
  };
}

export interface CrewSchedule {
  id: string;
  crewMemberId: string;
  flightNumber: string;
  route: string;
  scheduledDeparture: Date;
  scheduledArrival: Date;
  actualDeparture?: Date;
  actualArrival?: Date;
  position: CrewPosition;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
}

export interface CrewAvailability {
  crewMemberId: string;
  date: Date;
  isAvailable: boolean;
  reason?: string;
  shiftPreference?: 'Morning' | 'Afternoon' | 'Night' | 'Any';
}

export interface CrewWellnessMetrics {
  crewMemberId: string;
  fatigueLevel: FatigueLevel;
  fatigueScore: number;
  restHoursLast24h: number;
  restHoursLast7d: number;
  flightHoursLast30d: number;
  wellnessScore: number; // 0-100
  lastAssessment: Date;
  recommendations: string[];
  // Enhanced live metrics with duplicate data
  sleepQuality: number; // 0-100
  heartRate: number; // bpm
  liveHeartRate: number; // bpm - live updating
  stressLevel: number; // 0-100
  energyScore: number; // 0-100
  alertnessLevel: number; // 0-100
  recoveryScore: number; // 0-100
  // Historical data for graphs
  sleepHistory: Array<{ timestamp: Date; value: number; deep: number; rem: number }>;
  stressHistory: Array<{ timestamp: Date; value: number; source: string }>;
  strainRecoveryHistory: Array<{ timestamp: Date; strain: number; recovery: number }>;
  heartRateHistory: Array<{ timestamp: Date; value: number; variability: number }>;
  // Trends
  trends: {
    sleepTrend: 'improving' | 'declining' | 'stable';
    stressTrend: 'improving' | 'declining' | 'stable';
    recoveryTrend: 'improving' | 'declining' | 'stable';
    heartRateTrend: 'improving' | 'declining' | 'stable';
  };
}

export interface CrewReport {
  period: {
    start: Date;
    end: Date;
  };
  totalCrew: number;
  availableCrew: number;
  onDutyCrew: number;
  restingCrew: number;
  unavailableCrew: number;
  averageFatigueScore: number;
  complianceRate: number;
  utilizationRate: number;
}