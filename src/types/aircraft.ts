// Aircraft tracking and maintenance types

export type AircraftStatus = 'In Flight' | 'On Ground' | 'Maintenance' | 'Out of Service';
export type MaintenanceType = 'A-Check' | 'B-Check' | 'C-Check' | 'D-Check' | 'Line Maintenance' | 'Unscheduled';
export type MaintenancePriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Aircraft {
  id: string;
  registration: string;
  model: string;
  manufacturer: string;
  status: AircraftStatus;
  location: string;
  currentFlight?: string;
  nextMaintenance: Date;
  flightHours: number;
  cycleCount: number;
  lastMaintenance: Date;
  homeBase: string;
  capacity: {
    passengers: number;
    cargo: number; // in kg
  };
  specifications: {
    maxRange: number; // in km
    cruiseSpeed: number; // in km/h
    fuelCapacity: number; // in liters
  };
}

export interface MaintenanceRecord {
  id: string;
  aircraftId: string;
  type: MaintenanceType;
  priority: MaintenancePriority;
  description: string;
  scheduledDate: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled' | 'Overdue';
  technician?: string;
  location: string;
  estimatedDuration: number; // in hours
  actualDuration?: number; // in hours
  cost?: number;
  notes?: string;
  partsUsed?: string[];
}

export interface FlightStatus {
  flightNumber: string;
  aircraftId: string;
  route: {
    departure: string;
    arrival: string;
  };
  scheduledDeparture: Date;
  scheduledArrival: Date;
  actualDeparture?: Date;
  actualArrival?: Date;
  status: 'Scheduled' | 'Boarding' | 'Departed' | 'In Flight' | 'Arrived' | 'Cancelled' | 'Delayed';
  delay?: number; // in minutes
  gate?: string;
  altitude?: number;
  speed?: number;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface AircraftPerformance {
  aircraftId: string;
  period: {
    start: Date;
    end: Date;
  };
  flightHours: number;
  cycles: number;
  onTimePerformance: number; // percentage
  fuelEfficiency: number;
  maintenanceEvents: number;
  utilizationRate: number; // percentage
  reliability: number; // percentage
}

export interface FleetOverview {
  totalAircraft: number;
  inService: number;
  inFlight: number;
  onGround: number;
  inMaintenance: number;
  outOfService: number;
  utilizationRate: number;
  averageAge: number; // in years
  maintenanceDue: number;
  lastUpdated: Date;
}