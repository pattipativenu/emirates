// Enhanced Alert System Types for Emirates PulseOps

export interface AlertRule {
  id: string
  metadata: AlertMetadata
  conditions: AlertConditions
  actions: AlertActions
  configuration: AlertConfiguration
  monitoring: AlertMonitoring
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface AlertMetadata {
  name: string
  description: string
  category: AlertCategory
  priority: AlertPriority
  tags: string[]
  version: number
  deprecated: boolean
}

export enum AlertCategory {
  OPERATIONAL = 'operational',
  SAFETY = 'safety',
  SECURITY = 'security',
  TECHNICAL = 'technical',
  REGULATORY = 'regulatory',
  WEATHER = 'weather',
  CREW = 'crew',
  AIRCRAFT = 'aircraft',
  PASSENGER = 'passenger'
}

export enum AlertPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency'
}

export interface AlertConditions {
  logicOperator: 'AND' | 'OR'
  rules: AlertCondition[]
  timeWindow?: TimeWindow
  aggregation?: AggregationRule
  dependencies?: AlertDependency[]
}

export interface AlertCondition {
  id: string
  field: string // e.g., 'crew.fatigueScore', 'weather.visibility', 'flight.delay'
  operator: ConditionOperator
  value: any
  dataSource: DataSource
  confidence?: number // for AI-predicted values
  weight?: number // for weighted conditions
  description?: string
}

export enum ConditionOperator {
  EQUALS = 'eq',
  NOT_EQUALS = 'ne',
  GREATER_THAN = 'gt',
  GREATER_THAN_OR_EQUAL = 'gte',
  LESS_THAN = 'lt',
  LESS_THAN_OR_EQUAL = 'lte',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not_contains',
  IN = 'in',
  NOT_IN = 'not_in',
  BETWEEN = 'between',
  REGEX = 'regex',
  IS_NULL = 'is_null',
  IS_NOT_NULL = 'is_not_null'
}

export enum DataSource {
  REALTIME = 'realtime',
  HISTORICAL = 'historical',
  PREDICTED = 'predicted',
  EXTERNAL = 'external',
  CALCULATED = 'calculated'
}

export interface TimeWindow {
  duration: number
  unit: 'seconds' | 'minutes' | 'hours' | 'days'
  sliding: boolean
}

export interface AggregationRule {
  function: 'count' | 'sum' | 'avg' | 'min' | 'max' | 'percentile'
  field?: string
  percentile?: number
  groupBy?: string[]
}

export interface AlertDependency {
  alertRuleId: string
  relationship: 'requires' | 'excludes' | 'follows'
  timeOffset?: number // seconds
}

export interface AlertActions {
  notifications: NotificationAction[]
  automatedResponses: AutomatedAction[]
  escalation: EscalationRule[]
  webhooks: WebhookAction[]
}

export interface NotificationAction {
  id: string
  type: AlertNotificationType
  recipients: NotificationRecipient[]
  template: NotificationTemplate
  conditions?: NotificationCondition[]
  delay?: number // seconds
  retryPolicy?: RetryPolicy
}

export enum AlertNotificationType {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  TEAMS = 'teams',
  SLACK = 'slack',
  DASHBOARD = 'dashboard',
  VOICE = 'voice',
  PAGER = 'pager'
}

export interface NotificationRecipient {
  type: 'user' | 'role' | 'group' | 'external'
  identifier: string
  name?: string
  contactInfo?: ContactInfo
}

export interface ContactInfo {
  email?: string
  phone?: string
  slackUserId?: string
  teamsUserId?: string
}

export interface NotificationTemplate {
  subject: string
  body: string
  format: 'text' | 'html' | 'markdown'
  variables: Record<string, any>
  attachments?: NotificationAttachment[]
}

export interface NotificationAttachment {
  name: string
  type: 'pdf' | 'csv' | 'json' | 'image'
  content: string | Buffer
  url?: string
}

export interface NotificationCondition {
  field: string
  operator: ConditionOperator
  value: any
}

export interface RetryPolicy {
  maxAttempts: number
  backoffStrategy: 'linear' | 'exponential' | 'fixed'
  initialDelay: number
  maxDelay: number
  multiplier?: number
}

export interface AutomatedAction {
  id: string
  type: AutomatedActionType
  parameters: Record<string, any>
  conditions?: ActionCondition[]
  timeout?: number
  rollbackAction?: AutomatedAction
}

export enum AutomatedActionType {
  CREW_REASSIGNMENT = 'crew_reassignment',
  FLIGHT_DELAY = 'flight_delay',
  GATE_CHANGE = 'gate_change',
  MAINTENANCE_REQUEST = 'maintenance_request',
  WEATHER_REROUTE = 'weather_reroute',
  PASSENGER_NOTIFICATION = 'passenger_notification',
  SYSTEM_RESTART = 'system_restart',
  BACKUP_ACTIVATION = 'backup_activation',
  EMERGENCY_PROTOCOL = 'emergency_protocol'
}

export interface ActionCondition {
  field: string
  operator: ConditionOperator
  value: any
  required: boolean
}

export interface EscalationRule {
  id: string
  level: number
  triggerAfter: number // seconds
  recipients: NotificationRecipient[]
  actions: AutomatedAction[]
  stopOnAcknowledge: boolean
  maxEscalations?: number
}

export interface WebhookAction {
  id: string
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH'
  headers: Record<string, string>
  payload: Record<string, any>
  authentication?: WebhookAuth
  retryPolicy?: RetryPolicy
}

export interface WebhookAuth {
  type: 'none' | 'basic' | 'bearer' | 'api_key' | 'oauth2'
  credentials: Record<string, string>
}

export interface AlertConfiguration {
  enabled: boolean
  suppressionRules: SuppressionRule[]
  throttling: ThrottlingConfig
  validityPeriod?: AlertDateRange
  testMode: boolean
  maintenanceMode: boolean
}

export interface SuppressionRule {
  id: string
  type: 'time_based' | 'condition_based' | 'manual'
  startTime?: Date
  endTime?: Date
  conditions?: AlertCondition[]
  reason: string
  createdBy: string
}

export interface ThrottlingConfig {
  enabled: boolean
  maxAlertsPerMinute: number
  maxAlertsPerHour: number
  groupingWindow: number // seconds
  groupingFields: string[]
}

export interface AlertDateRange {
  startDate: Date
  endDate: Date
  timezone: string
}

export interface AlertMonitoring {
  triggerCount: number
  lastTriggered?: Date
  averageResponseTime: number
  falsePositiveRate: number
  acknowledgeRate: number
  resolutionRate: number
  escalationRate: number
  performanceMetrics: AlertPerformanceMetrics
}

export interface AlertPerformanceMetrics {
  totalTriggers: number
  trueTriggers: number
  falseTriggers: number
  averageResolutionTime: number
  peakTriggerRate: number
  downtimeImpact: number
  costImpact?: number
}

// Alert Instance Types
export interface AlertInstance {
  id: string
  ruleId: string
  ruleName: string
  category: AlertCategory
  priority: AlertPriority
  severity: AlertSeverity
  triggeredAt: Date
  message: string
  description?: string
  context: AlertContext
  status: AlertStatus
  assignedTo?: string
  acknowledgedBy?: string
  acknowledgedAt?: Date
  resolvedBy?: string
  resolvedAt?: Date
  escalated: boolean
  escalatedAt?: Date
  escalationLevel: number
  tags: string[]
  relatedAlerts: string[]
  timeline: AlertEvent[]
}

export enum AlertSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
  FATAL = 'fatal'
}

export enum AlertStatus {
  ACTIVE = 'active',
  ACKNOWLEDGED = 'acknowledged',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  SUPPRESSED = 'suppressed',
  EXPIRED = 'expired'
}

export interface AlertContext {
  source: string
  sourceId?: string
  affectedResources: AffectedResource[]
  location?: Location
  environment: string
  additionalData: Record<string, any>
}

export interface AffectedResource {
  type: 'flight' | 'crew' | 'aircraft' | 'gate' | 'system' | 'passenger'
  id: string
  name: string
  impact: 'low' | 'medium' | 'high' | 'critical'
}

export interface Location {
  airport?: string
  terminal?: string
  gate?: string
  coordinates?: {
    latitude: number
    longitude: number
  }
}

export interface AlertEvent {
  id: string
  type: AlertEventType
  timestamp: Date
  userId?: string
  description: string
  details?: Record<string, any>
}

export enum AlertEventType {
  TRIGGERED = 'triggered',
  ACKNOWLEDGED = 'acknowledged',
  ESCALATED = 'escalated',
  ASSIGNED = 'assigned',
  COMMENTED = 'commented',
  STATUS_CHANGED = 'status_changed',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  REOPENED = 'reopened'
}

// Alert Templates and Categories
export interface AlertTemplate {
  id: string
  name: string
  description: string
  category: AlertCategory
  useCase: string
  conditions: AlertConditions
  actions: AlertActions
  configuration: Partial<AlertConfiguration>
  tags: string[]
  popularity: number
  createdBy: string
  isPublic: boolean
}

export interface AlertCategoryConfig {
  category: AlertCategory
  defaultPriority: AlertPriority
  defaultActions: AlertActions
  requiredFields: string[]
  escalationPolicy: EscalationRule[]
  retentionPeriod: number // days
}

// Alert Analytics Types
export interface AlertAnalytics {
  period: AnalyticsPeriod
  totalAlerts: number
  alertsByCategory: Record<AlertCategory, number>
  alertsByPriority: Record<AlertPriority, number>
  alertsByStatus: Record<AlertStatus, number>
  averageResponseTime: number
  averageResolutionTime: number
  falsePositiveRate: number
  escalationRate: number
  topAlertRules: AlertRuleStats[]
  trends: AlertTrend[]
}

export interface AnalyticsPeriod {
  startDate: Date
  endDate: Date
  granularity: 'hour' | 'day' | 'week' | 'month'
}

export interface AlertRuleStats {
  ruleId: string
  ruleName: string
  triggerCount: number
  falsePositiveCount: number
  averageResolutionTime: number
  impact: 'low' | 'medium' | 'high'
}

export interface AlertTrend {
  timestamp: Date
  alertCount: number
  category: AlertCategory
  priority: AlertPriority
}

// Alert Integration Types
export interface AlertIntegration {
  id: string
  name: string
  type: AlertIntegrationType
  configuration: IntegrationConfig
  status: IntegrationStatus
  lastSync?: Date
  errorCount: number
  successCount: number
}

export enum AlertIntegrationType {
  EXTERNAL_MONITORING = 'external_monitoring',
  TICKETING_SYSTEM = 'ticketing_system',
  COMMUNICATION_PLATFORM = 'communication_platform',
  AUTOMATION_TOOL = 'automation_tool',
  ANALYTICS_PLATFORM = 'analytics_platform'
}

export interface IntegrationConfig {
  endpoint: string
  authentication: WebhookAuth
  mappings: FieldMapping[]
  filters: IntegrationFilter[]
  transformations: DataTransformation[]
}

export interface FieldMapping {
  sourceField: string
  targetField: string
  transformation?: string
  required: boolean
}

export interface IntegrationFilter {
  field: string
  operator: ConditionOperator
  value: any
}

export interface DataTransformation {
  type: 'format' | 'calculate' | 'lookup' | 'conditional'
  parameters: Record<string, any>
}

export enum IntegrationStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
  TESTING = 'testing',
  MAINTENANCE = 'maintenance'
}