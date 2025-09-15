// Shared utility types and enums

// Common status types
export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting' | 'error';
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
export type Theme = 'light' | 'dark';

// API response wrapper
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: Date;
  errors?: string[];
}

// Pagination types
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Filter and search types
export interface DateRange {
  start: Date;
  end: Date;
}

export interface SearchParams {
  query?: string;
  filters?: Record<string, any>;
  dateRange?: DateRange;
}

// Chart and visualization types
export interface ChartDataPoint {
  timestamp: Date;
  value: number;
  label?: string;
  category?: string;
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'area';
  title: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  showLegend?: boolean;
  colors?: string[];
}

// Notification types
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  autoClose?: boolean;
  duration?: number; // in milliseconds
}

// User and authentication types
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'manager' | 'operator' | 'viewer';
  permissions: string[];
  lastLogin?: Date;
}

// System configuration types
export interface SystemConfig {
  refreshInterval: number; // in milliseconds
  maxAlerts: number;
  defaultTheme: Theme;
  enableVoiceInput: boolean;
  enableNotifications: boolean;
  apiEndpoints: Record<string, string>;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
  context?: string;
}

// Real-time update types
export interface RealTimeUpdate<T> {
  type: 'create' | 'update' | 'delete';
  entity: string;
  data: T;
  timestamp: Date;
}

// Generic utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Emirates specific types
export const EMIRATES_STATIONS = [
  'DXB', 'DWC', 'LHR', 'CDG', 'FRA', 'JFK', 'LAX', 'SYD', 'BOM', 'DEL'
] as const;

export type EmiratesStation = typeof EMIRATES_STATIONS[number];

export const AIRCRAFT_MODELS = [
  'A380-800', 'B777-300ER', 'B777-200LR', 'B777F', 'A350-900'
] as const;

export type EmiratesAircraftModel = typeof AIRCRAFT_MODELS[number];