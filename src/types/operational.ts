// Operational health and metrics types

export interface OperationalHealth {
  onTimePerformance: number;
  operationalHealth: number;
  crewCoverage: number;
  lastUpdated: Date;
}

export interface MetricsData {
  totalFlights: number;
  onTimeFlights: number;
  delayedFlights: number;
  cancelledFlights: number;
  averageDelay: number;
  crewUtilization: number;
  aircraftUtilization: number;
}

export interface StationMetrics {
  id: string;
  name: string;
  code: string;
  passengerFlow: number;
  resourceUtilization: number;
  groundOperationsStatus: 'Normal' | 'Busy' | 'Critical';
  bottlenecks: string[];
  efficiency: number;
  lastUpdated: Date;
}

export interface DashboardSummary {
  operationalHealth: OperationalHealth;
  todayMetrics: MetricsData;
  stationOverview: StationMetrics[];
  timestamp: Date;
}