// API response types and endpoint definitions

import { ApiResponse, PaginatedResponse } from './common';
import { OperationalHealth, MetricsData, StationMetrics, DashboardSummary } from './operational';
// Basic Alert interface for API responses
interface Alert {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'acknowledged' | 'resolved';
  description: string;
  timestamp: Date;
}
import { CrewMember, CrewSchedule, CrewWellnessMetrics, CrewReport } from './crew';
import { Aircraft, MaintenanceRecord, FlightStatus, AircraftPerformance, FleetOverview } from './aircraft';

// API endpoint definitions
export const API_ENDPOINTS = {
  // Operational endpoints
  operationalHealth: '/api/operational-health',
  metrics: '/api/metrics',
  dashboard: '/api/dashboard',
  
  // Alerts endpoints
  alerts: '/api/alerts',
  alertsSearch: '/api/alerts/search',
  liveActivity: '/api/live-activity',
  
  // Crew endpoints
  crew: '/api/crew',
  crewSchedules: '/api/crew/schedules',
  crewWellness: '/api/crew/wellness',
  crewReports: '/api/crew/reports',
  
  // Aircraft endpoints
  aircraft: '/api/aircraft',
  maintenance: '/api/maintenance',
  flightStatus: '/api/flights',
  fleetOverview: '/api/fleet/overview',
  
  // Station endpoints
  stations: '/api/stations',
  stationMetrics: '/api/stations/metrics',
  
  // AI and recommendations
  aiQuery: '/api/ai/query',
  recommendations: '/api/recommendations',
  
  // Schedules and simulations
  schedules: '/api/schedules',
  simulations: '/api/simulations'
} as const;

// Operational API responses
export type OperationalHealthResponse = ApiResponse<OperationalHealth>;
export type MetricsResponse = ApiResponse<MetricsData>;
export type DashboardResponse = ApiResponse<DashboardSummary>;
export type StationMetricsResponse = ApiResponse<StationMetrics[]>;

// Alerts API responses
// export type AlertResponse = ApiResponse<Alert>;
// export type AlertsListResponse = ApiResponse<AlertsResponse>;
// export type LiveActivityResponse = ApiResponse<LiveActivityItem[]>;

// Crew API responses
export type CrewMemberResponse = ApiResponse<CrewMember>;
export type CrewListResponse = ApiResponse<PaginatedResponse<CrewMember>>;
export type CrewSchedulesResponse = ApiResponse<CrewSchedule[]>;
export type CrewWellnessResponse = ApiResponse<CrewWellnessMetrics[]>;
export type CrewReportResponse = ApiResponse<CrewReport>;

// Aircraft API responses
export type AircraftResponse = ApiResponse<Aircraft>;
export type AircraftListResponse = ApiResponse<Aircraft[]>;
export type MaintenanceResponse = ApiResponse<MaintenanceRecord[]>;
export type FlightStatusResponse = ApiResponse<FlightStatus[]>;
export type AircraftPerformanceResponse = ApiResponse<AircraftPerformance>;
export type FleetOverviewResponse = ApiResponse<FleetOverview>;

// AI and recommendations API responses
export interface AIQueryRequest {
  query: string;
  context?: Record<string, any>;
  userId?: string;
}

export interface AIQueryResponse {
  response: string;
  confidence: number;
  suggestions?: string[];
  relatedData?: any[];
  timestamp: Date;
}

export interface Recommendation {
  id: string;
  type: 'operational' | 'maintenance' | 'crew' | 'schedule';
  priority: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  impact: string;
  actionRequired: boolean;
  estimatedBenefit?: string;
  implementationEffort?: 'low' | 'medium' | 'high';
  createdAt: Date;
  validUntil?: Date;
}

export type AIQueryApiResponse = ApiResponse<AIQueryResponse>;
export type RecommendationsResponse = ApiResponse<Recommendation[]>;

// Schedule and simulation types
export interface FlightSchedule {
  id: string;
  flightNumber: string;
  route: {
    departure: string;
    arrival: string;
  };
  aircraft: string;
  crew: string[];
  scheduledDeparture: Date;
  scheduledArrival: Date;
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'delayed';
  passengers: number;
  cargo: number;
}

export interface SimulationScenario {
  id: string;
  name: string;
  description: string;
  parameters: Record<string, any>;
  expectedOutcome: string;
  createdAt: Date;
  lastRun?: Date;
}

export interface SimulationResult {
  scenarioId: string;
  runId: string;
  startTime: Date;
  endTime: Date;
  results: {
    metrics: Record<string, number>;
    alerts: Alert[];
    recommendations: Recommendation[];
    summary: string;
  };
  success: boolean;
  errors?: string[];
}

export type SchedulesResponse = ApiResponse<FlightSchedule[]>;
export type SimulationScenariosResponse = ApiResponse<SimulationScenario[]>;
export type SimulationResultResponse = ApiResponse<SimulationResult>;

// Request types for API calls
export interface CreateAlertRequest {
  type: Alert['type'];
  severity: Alert['severity'];
  description: string;
  route?: string;
  station?: string;
  details?: Record<string, any>;
}

export interface UpdateAlertRequest {
  status?: Alert['status'];
  acknowledgedBy?: string;
  resolvedBy?: string;
  notes?: string;
}

export interface UpdateCrewStatusRequest {
  status: CrewMember['status'];
  reason?: string;
  nextAvailable?: Date;
}

export interface ScheduleMaintenanceRequest {
  aircraftId: string;
  type: MaintenanceRecord['type'];
  scheduledDate: Date;
  description: string;
  estimatedDuration: number;
  priority: MaintenanceRecord['priority'];
}