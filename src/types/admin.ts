// Enhanced User Management Types for Emirates PulseOps Admin System

export interface EnhancedUser {
  id: string
  personalInfo: PersonalInfo
  authentication: AuthenticationInfo
  authorization: AuthorizationInfo
  activity: ActivityInfo
  compliance: ComplianceInfo
  createdAt: Date
  updatedAt: Date
  status: UserStatus
}

export interface PersonalInfo {
  firstName: string
  lastName: string
  email: string
  phone?: string
  employeeId: string
  department?: string
  location?: string
  timezone?: string
}

export interface AuthenticationInfo {
  mfaEnabled: boolean
  mfaMethods: MFAMethod[]
  lastLogin?: Date
  passwordLastChanged: Date
  failedLoginAttempts: number
  accountLocked: boolean
  lockoutUntil?: Date
  passwordHash: string
  recoveryEmail?: string
}

export interface AuthorizationInfo {
  primaryRole: AirlineRole
  additionalRoles: AirlineRole[]
  permissions: Permission[]
  accessScope: AccessScope
  temporaryAccess: TemporaryAccess[]
  effectivePermissions: Permission[]
}

export interface ActivityInfo {
  sessionHistory: UserSession[]
  recentActions: UserAction[]
  loginLocations: LoginLocation[]
  lastActivity: Date
  totalSessions: number
  averageSessionDuration: number
}

export interface ComplianceInfo {
  backgroundCheckDate?: Date
  trainingCompletions: TrainingRecord[]
  certifications: Certification[]
  complianceStatus: ComplianceStatus
  lastAuditDate?: Date
  requiredTraining: string[]
}

// Airline-Specific Role System
export interface AirlineRole {
  id: string
  name: AirlineRoleName
  displayName: string
  description: string
  permissions: Permission[]
  accessLevel: AccessLevel
  restrictions: AccessRestriction[]
  hierarchy: number
  canDelegate: boolean
  maxDelegationLevel: number
}

export enum AirlineRoleName {
  ADMIN = 'admin',
  OPERATIONS_MANAGER = 'operations_manager',
  DISPATCHER = 'dispatcher',
  STATION_MANAGER = 'station_manager',
  CREW_SCHEDULER = 'crew_scheduler',
  SAFETY_OFFICER = 'safety_officer',
  MAINTENANCE_COORDINATOR = 'maintenance_coordinator',
  GROUND_OPERATIONS = 'ground_operations',
  EMERGENCY_COORDINATOR = 'emergency_coordinator',
  VIEWER = 'viewer'
}

export interface Permission {
  id: string
  resource: ResourceType
  action: ActionType
  conditions?: PermissionCondition[]
  scope?: PermissionScope
  timeRestrictions?: TimeRestriction[]
}

export enum ResourceType {
  USERS = 'users',
  ALERTS = 'alerts',
  AI_MODELS = 'ai_models',
  SYSTEM_HEALTH = 'system_health',
  INTEGRATIONS = 'integrations',
  EMERGENCY_CONSOLE = 'emergency_console',
  COMPLIANCE = 'compliance',
  FEATURES = 'features',
  FLIGHTS = 'flights',
  CREW = 'crew',
  AIRCRAFT = 'aircraft',
  WEATHER = 'weather',
  REPORTS = 'reports'
}

export enum ActionType {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  EXECUTE = 'execute',
  APPROVE = 'approve',
  OVERRIDE = 'override',
  EXPORT = 'export',
  IMPORT = 'import'
}

export interface PermissionCondition {
  field: string
  operator: 'eq' | 'ne' | 'in' | 'not_in' | 'gt' | 'lt' | 'contains'
  value: any
}

export interface PermissionScope {
  type: 'global' | 'regional' | 'station' | 'department' | 'self'
  value?: string
  restrictions?: string[]
}

export interface TimeRestriction {
  startTime: string // HH:MM format
  endTime: string
  daysOfWeek: number[] // 0-6, Sunday = 0
  timezone: string
}

export enum AccessLevel {
  GLOBAL = 'global',
  REGIONAL = 'regional',
  STATION = 'station',
  DEPARTMENT = 'department'
}

export interface AccessScope {
  level: AccessLevel
  regions?: string[]
  stations?: string[]
  departments?: string[]
  restrictions?: AccessRestriction[]
}

export interface AccessRestriction {
  type: 'time' | 'location' | 'ip' | 'device' | 'concurrent_sessions'
  value: string
  description: string
}

export interface TemporaryAccess {
  id: string
  roleId: string
  grantedBy: string
  grantedAt: Date
  expiresAt: Date
  reason: string
  scope?: AccessScope
  active: boolean
}

// Authentication Types
export enum MFAMethod {
  TOTP = 'totp',
  SMS = 'sms',
  EMAIL = 'email',
  HARDWARE_TOKEN = 'hardware_token',
  BIOMETRIC = 'biometric'
}

export interface UserSession {
  id: string
  userId: string
  deviceInfo: DeviceInfo
  ipAddress: string
  location?: GeoLocation
  startTime: Date
  endTime?: Date
  duration?: number
  active: boolean
  userAgent: string
}

export interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet'
  os: string
  browser: string
  fingerprint: string
}

export interface GeoLocation {
  country: string
  region: string
  city: string
  latitude?: number
  longitude?: number
}

export interface UserAction {
  id: string
  userId: string
  action: string
  resource: string
  resourceId?: string
  timestamp: Date
  ipAddress: string
  userAgent: string
  result: 'success' | 'failure' | 'partial'
  details?: Record<string, any>
  riskScore?: number
}

export interface LoginLocation {
  ipAddress: string
  location: GeoLocation
  firstSeen: Date
  lastSeen: Date
  trusted: boolean
  riskLevel: 'low' | 'medium' | 'high'
}

// Compliance Types
export interface TrainingRecord {
  id: string
  trainingName: string
  completedAt: Date
  expiresAt?: Date
  score?: number
  certificateUrl?: string
  required: boolean
  status: 'completed' | 'expired' | 'pending'
}

export interface Certification {
  id: string
  name: string
  issuedBy: string
  issuedAt: Date
  expiresAt?: Date
  certificateNumber: string
  status: 'active' | 'expired' | 'suspended'
  renewalRequired: boolean
}

export enum ComplianceStatus {
  COMPLIANT = 'compliant',
  NON_COMPLIANT = 'non_compliant',
  PENDING_REVIEW = 'pending_review',
  GRACE_PERIOD = 'grace_period'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_ACTIVATION = 'pending_activation',
  LOCKED = 'locked'
}

// Bulk Operations Types
export interface BulkUserOperation {
  id: string
  type: BulkOperationType
  users: string[]
  parameters: Record<string, any>
  initiatedBy: string
  initiatedAt: Date
  status: BulkOperationStatus
  progress: number
  results?: BulkOperationResult[]
  completedAt?: Date
}

export enum BulkOperationType {
  ACTIVATE = 'activate',
  DEACTIVATE = 'deactivate',
  ROLE_ASSIGNMENT = 'role_assignment',
  PERMISSION_UPDATE = 'permission_update',
  PASSWORD_RESET = 'password_reset',
  MFA_ENABLE = 'mfa_enable',
  EXPORT = 'export',
  IMPORT = 'import'
}

export enum BulkOperationStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface BulkOperationResult {
  userId: string
  status: 'success' | 'failure'
  error?: string
  details?: Record<string, any>
}

// User Import/Export Types
export interface UserImportData {
  firstName: string
  lastName: string
  email: string
  employeeId: string
  role: string
  department?: string
  phone?: string
  location?: string
}

export interface UserExportData extends UserImportData {
  id: string
  status: UserStatus
  lastLogin?: Date
  createdAt: Date
  permissions: string[]
}

// Role Management Types
export interface RoleTemplate {
  id: string
  name: string
  description: string
  baseRole: AirlineRoleName
  permissions: Permission[]
  commonUseCase: string
  category: 'operational' | 'administrative' | 'safety' | 'technical'
}

export interface RoleAssignment {
  id: string
  userId: string
  roleId: string
  assignedBy: string
  assignedAt: Date
  expiresAt?: Date
  scope?: AccessScope
  reason?: string
  active: boolean
}

// Security and Audit Types
export interface SecurityEvent {
  id: string
  type: SecurityEventType
  severity: SecuritySeverity
  userId?: string
  ipAddress: string
  userAgent: string
  timestamp: Date
  details: Record<string, any>
  riskScore: number
  resolved: boolean
  resolvedBy?: string
  resolvedAt?: Date
}

export enum SecurityEventType {
  LOGIN_ATTEMPT = 'login_attempt',
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILURE = 'login_failure',
  PERMISSION_CHANGE = 'permission_change',
  ROLE_CHANGE = 'role_change',
  DATA_ACCESS = 'data_access',
  SYSTEM_CHANGE = 'system_change',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  ACCOUNT_LOCKOUT = 'account_lockout',
  PASSWORD_CHANGE = 'password_change',
  MFA_SETUP = 'mfa_setup',
  MFA_BYPASS = 'mfa_bypass'
}

export enum SecuritySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface AuditLog {
  id: string
  userId: string
  action: string
  resource: string
  resourceId?: string
  oldValue?: any
  newValue?: any
  timestamp: Date
  ipAddress: string
  userAgent: string
  sessionId: string
  success: boolean
  errorMessage?: string
}