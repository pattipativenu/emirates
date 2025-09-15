import { 
  UserSession, 
  UserAction, 
  LoginLocation, 
  SecurityEvent,
  SecurityEventType,
  SecuritySeverity,
  EnhancedUser,
  DeviceInfo,
  GeoLocation 
} from '@/types/admin'

export interface ActivityTrackingConfig {
  sessionTimeout: number // minutes
  maxSessionsPerUser: number
  trackGeolocation: boolean
  trackDeviceFingerprinting: boolean
  riskScoreThreshold: number
  suspiciousActivityThreshold: number
}

export interface ActivityAnalytics {
  totalSessions: number
  averageSessionDuration: number
  uniqueLocations: number
  deviceTypes: Record<string, number>
  actionsByType: Record<string, number>
  riskEvents: number
  peakActivityHours: number[]
}

export class UserActivityService {
  private static instance: UserActivityService
  private config: ActivityTrackingConfig
  private sessions: Map<string, UserSession[]> = new Map()
  private actions: Map<string, UserAction[]> = new Map()
  private locations: Map<string, LoginLocation[]> = new Map()
  private securityEvents: Map<string, SecurityEvent[]> = new Map()

  private constructor() {
    this.config = {
      sessionTimeout: 30, // 30 minutes
      maxSessionsPerUser: 5,
      trackGeolocation: true,
      trackDeviceFingerprinting: true,
      riskScoreThreshold: 70,
      suspiciousActivityThreshold: 10
    }
  }

  public static getInstance(): UserActivityService {
    if (!UserActivityService.instance) {
      UserActivityService.instance = new UserActivityService()
    }
    return UserActivityService.instance
  }

  // Configuration Management
  public updateConfiguration(config: Partial<ActivityTrackingConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public getConfiguration(): ActivityTrackingConfig {
    return { ...this.config }
  }

  // Session Management
  public async startSession(
    userId: string, 
    deviceInfo: DeviceInfo, 
    ipAddress: string,
    userAgent: string
  ): Promise<UserSession> {
    const location = await this.getLocationFromIP(ipAddress)
    
    const session: UserSession = {
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      deviceInfo,
      ipAddress,
      location,
      startTime: new Date(),
      active: true,
      userAgent
    }

    // Store session
    const userSessions = this.sessions.get(userId) || []
    userSessions.push(session)
    
    // Enforce max sessions limit
    if (userSessions.length > this.config.maxSessionsPerUser) {
      const oldestSession = userSessions
        .filter(s => s.active)
        .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())[0]
      
      if (oldestSession) {
        await this.endSession(userId, oldestSession.id)
      }
    }
    
    this.sessions.set(userId, userSessions)

    // Track login location
    await this.trackLoginLocation(userId, ipAddress, location)

    // Log security event
    await this.logSecurityEvent(userId, {
      type: SecurityEventType.LOGIN_SUCCESS,
      severity: SecuritySeverity.LOW,
      ipAddress,
      userAgent,
      details: { sessionId: session.id, deviceType: deviceInfo.type }
    })

    return session
  }

  public async endSession(userId: string, sessionId: string): Promise<void> {
    const userSessions = this.sessions.get(userId) || []
    const session = userSessions.find(s => s.id === sessionId)
    
    if (session && session.active) {
      session.active = false
      session.endTime = new Date()
      session.duration = session.endTime.getTime() - session.startTime.getTime()
      
      // Log session end
      await this.logAction(userId, {
        action: 'logout',
        resource: 'session',
        resourceId: sessionId,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        result: 'success'
      })
    }
  }

  public async endAllSessions(userId: string): Promise<void> {
    const userSessions = this.sessions.get(userId) || []
    const activeSessions = userSessions.filter(s => s.active)
    
    for (const session of activeSessions) {
      await this.endSession(userId, session.id)
    }
  }

  public getUserSessions(userId: string, activeOnly: boolean = false): UserSession[] {
    const sessions = this.sessions.get(userId) || []
    return activeOnly ? sessions.filter(s => s.active) : sessions
  }

  // Action Tracking
  public async logAction(userId: string, actionData: Omit<UserAction, 'id' | 'userId' | 'timestamp'>): Promise<UserAction> {
    const action: UserAction = {
      id: `action-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      timestamp: new Date(),
      riskScore: this.calculateActionRiskScore(actionData),
      ...actionData
    }

    const userActions = this.actions.get(userId) || []
    userActions.push(action)
    this.actions.set(userId, userActions)

    // Check for suspicious activity
    await this.checkSuspiciousActivity(userId, action)

    return action
  }

  public getUserActions(
    userId: string, 
    filters?: {
      timeRange?: { start: Date; end: Date }
      actionType?: string
      resource?: string
      result?: 'success' | 'failure' | 'partial'
    }
  ): UserAction[] {
    let actions = this.actions.get(userId) || []

    if (filters) {
      if (filters.timeRange) {
        actions = actions.filter(a => 
          a.timestamp >= filters.timeRange!.start && 
          a.timestamp <= filters.timeRange!.end
        )
      }
      
      if (filters.actionType) {
        actions = actions.filter(a => a.action === filters.actionType)
      }
      
      if (filters.resource) {
        actions = actions.filter(a => a.resource === filters.resource)
      }
      
      if (filters.result) {
        actions = actions.filter(a => a.result === filters.result)
      }
    }

    return actions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  // Location Tracking
  private async trackLoginLocation(userId: string, ipAddress: string, location?: GeoLocation): Promise<void> {
    if (!this.config.trackGeolocation || !location) return

    const userLocations = this.locations.get(userId) || []
    let existingLocation = userLocations.find(l => l.ipAddress === ipAddress)

    if (existingLocation) {
      existingLocation.lastSeen = new Date()
    } else {
      const riskLevel = await this.assessLocationRisk(userId, location)
      
      const loginLocation: LoginLocation = {
        ipAddress,
        location,
        firstSeen: new Date(),
        lastSeen: new Date(),
        trusted: riskLevel === 'low',
        riskLevel
      }

      userLocations.push(loginLocation)
      this.locations.set(userId, userLocations)

      // Log security event for new location
      if (riskLevel !== 'low') {
        await this.logSecurityEvent(userId, {
          type: SecurityEventType.SUSPICIOUS_ACTIVITY,
          severity: riskLevel === 'high' ? SecuritySeverity.HIGH : SecuritySeverity.MEDIUM,
          ipAddress,
          userAgent: 'Unknown',
          details: { 
            reason: 'new_location',
            location: `${location.city}, ${location.country}`,
            riskLevel 
          }
        })
      }
    }
  }

  private async assessLocationRisk(userId: string, location: GeoLocation): Promise<'low' | 'medium' | 'high'> {
    const userLocations = this.locations.get(userId) || []
    
    // If user has no previous locations, consider it medium risk
    if (userLocations.length === 0) return 'medium'

    // Check if location is in a known safe country/region
    const safeCountries = ['United States', 'United Kingdom', 'Canada', 'Australia', 'UAE', 'Germany', 'France']
    if (!safeCountries.includes(location.country)) return 'high'

    // Check distance from previous locations
    const previousLocations = userLocations.map(l => l.location)
    const minDistance = Math.min(...previousLocations.map(l => this.calculateDistance(location, l)))

    // If more than 1000km from any previous location, consider it medium risk
    if (minDistance > 1000) return 'medium'

    return 'low'
  }

  private calculateDistance(loc1: GeoLocation, loc2: GeoLocation): number {
    if (!loc1.latitude || !loc1.longitude || !loc2.latitude || !loc2.longitude) {
      return 0
    }

    const R = 6371 // Earth's radius in kilometers
    const dLat = this.toRadians(loc2.latitude - loc1.latitude)
    const dLon = this.toRadians(loc2.longitude - loc1.longitude)
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(loc1.latitude)) * Math.cos(this.toRadians(loc2.latitude)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2)
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180)
  }

  public getUserLoginLocations(userId: string): LoginLocation[] {
    return this.locations.get(userId) || []
  }

  // Security Event Management
  public async logSecurityEvent(
    userId: string, 
    eventData: Omit<SecurityEvent, 'id' | 'userId' | 'timestamp' | 'riskScore' | 'resolved'>
  ): Promise<SecurityEvent> {
    const event: SecurityEvent = {
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      timestamp: new Date(),
      riskScore: this.calculateEventRiskScore(eventData),
      resolved: false,
      ...eventData
    }

    const userEvents = this.securityEvents.get(userId) || []
    userEvents.push(event)
    this.securityEvents.set(userId, userEvents)

    // Auto-resolve low-risk events
    if (event.severity === SecuritySeverity.LOW) {
      event.resolved = true
    }

    return event
  }

  public getUserSecurityEvents(
    userId: string,
    filters?: {
      severity?: SecuritySeverity
      type?: SecurityEventType
      resolved?: boolean
      timeRange?: { start: Date; end: Date }
    }
  ): SecurityEvent[] {
    let events = this.securityEvents.get(userId) || []

    if (filters) {
      if (filters.severity) {
        events = events.filter(e => e.severity === filters.severity)
      }
      
      if (filters.type) {
        events = events.filter(e => e.type === filters.type)
      }
      
      if (filters.resolved !== undefined) {
        events = events.filter(e => e.resolved === filters.resolved)
      }
      
      if (filters.timeRange) {
        events = events.filter(e => 
          e.timestamp >= filters.timeRange!.start && 
          e.timestamp <= filters.timeRange!.end
        )
      }
    }

    return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  // Risk Assessment
  private calculateActionRiskScore(action: Omit<UserAction, 'id' | 'userId' | 'timestamp'>): number {
    let score = 0

    // Base score by action type
    const actionRiskScores = {
      'delete': 40,
      'update': 20,
      'create': 15,
      'login': 10,
      'view': 5,
      'logout': 0
    }
    
    score += actionRiskScores[action.action as keyof typeof actionRiskScores] || 10

    // Increase score for failed actions
    if (action.result === 'failure') {
      score += 30
    }

    // Increase score for sensitive resources
    const sensitiveResources = ['users', 'roles', 'permissions', 'system_config']
    if (sensitiveResources.includes(action.resource)) {
      score += 20
    }

    return Math.min(100, score)
  }

  private calculateEventRiskScore(event: Omit<SecurityEvent, 'id' | 'userId' | 'timestamp' | 'riskScore' | 'resolved'>): number {
    let score = 0

    // Base score by event type
    const eventRiskScores = {
      [SecurityEventType.LOGIN_FAILURE]: 30,
      [SecurityEventType.ACCOUNT_LOCKOUT]: 70,
      [SecurityEventType.SUSPICIOUS_ACTIVITY]: 50,
      [SecurityEventType.PERMISSION_CHANGE]: 40,
      [SecurityEventType.SYSTEM_CHANGE]: 60,
      [SecurityEventType.LOGIN_SUCCESS]: 5
    }
    
    score += (eventRiskScores as any)[event.type] || 20

    // Adjust by severity
    const severityMultipliers = {
      [SecuritySeverity.CRITICAL]: 2.0,
      [SecuritySeverity.HIGH]: 1.5,
      [SecuritySeverity.MEDIUM]: 1.2,
      [SecuritySeverity.LOW]: 1.0
    }
    
    score *= severityMultipliers[event.severity]

    return Math.min(100, Math.round(score))
  }

  // Suspicious Activity Detection
  private async checkSuspiciousActivity(userId: string, action: UserAction): Promise<void> {
    const recentActions = this.getUserActions(userId, {
      timeRange: {
        start: new Date(Date.now() - 60 * 60 * 1000), // Last hour
        end: new Date()
      }
    })

    // Check for rapid successive actions
    if (recentActions.length > this.config.suspiciousActivityThreshold) {
      await this.logSecurityEvent(userId, {
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        severity: SecuritySeverity.MEDIUM,
        ipAddress: action.ipAddress,
        userAgent: action.userAgent,
        details: {
          reason: 'rapid_actions',
          actionCount: recentActions.length,
          timeWindow: '1 hour'
        }
      })
    }

    // Check for failed actions pattern
    const failedActions = recentActions.filter(a => a.result === 'failure')
    if (failedActions.length >= 5) {
      await this.logSecurityEvent(userId, {
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        severity: SecuritySeverity.HIGH,
        ipAddress: action.ipAddress,
        userAgent: action.userAgent,
        details: {
          reason: 'multiple_failures',
          failureCount: failedActions.length,
          timeWindow: '1 hour'
        }
      })
    }

    // Check for unusual resource access
    const resourceCounts = recentActions.reduce((acc, a) => {
      acc[a.resource] = (acc[a.resource] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const unusualResources = Object.entries(resourceCounts)
      .filter(([resource, count]) => count > 20) // More than 20 actions on same resource
    
    if (unusualResources.length > 0) {
      await this.logSecurityEvent(userId, {
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        severity: SecuritySeverity.MEDIUM,
        ipAddress: action.ipAddress,
        userAgent: action.userAgent,
        details: {
          reason: 'unusual_resource_access',
          resources: unusualResources.map(([resource, count]) => ({ resource, count }))
        }
      })
    }
  }

  // Analytics and Reporting
  public getUserActivityAnalytics(userId: string, timeRange?: { start: Date; end: Date }): ActivityAnalytics {
    const sessions = this.getUserSessions(userId)
    const actions = this.getUserActions(userId, { timeRange })
    const locations = this.getUserLoginLocations(userId)
    const securityEvents = this.getUserSecurityEvents(userId, { timeRange })

    const filteredSessions = timeRange 
      ? sessions.filter(s => s.startTime >= timeRange.start && s.startTime <= timeRange.end)
      : sessions

    const totalDuration = filteredSessions
      .filter(s => s.duration)
      .reduce((sum, s) => sum + (s.duration || 0), 0)

    const deviceTypes = filteredSessions.reduce((acc, s) => {
      acc[s.deviceInfo.type] = (acc[s.deviceInfo.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const actionsByType = actions.reduce((acc, a) => {
      acc[a.action] = (acc[a.action] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const hourCounts = actions.reduce((acc, a) => {
      const hour = a.timestamp.getHours()
      acc[hour] = (acc[hour] || 0) + 1
      return acc
    }, {} as Record<number, number>)

    const peakActivityHours = Object.entries(hourCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => parseInt(hour))

    return {
      totalSessions: filteredSessions.length,
      averageSessionDuration: filteredSessions.length > 0 ? totalDuration / filteredSessions.length : 0,
      uniqueLocations: locations.length,
      deviceTypes,
      actionsByType,
      riskEvents: securityEvents.filter(e => e.severity === SecuritySeverity.HIGH || e.severity === SecuritySeverity.CRITICAL).length,
      peakActivityHours
    }
  }

  // Utility Methods
  private async getLocationFromIP(ipAddress: string): Promise<GeoLocation | undefined> {
    if (!this.config.trackGeolocation) return undefined

    try {
      // In a real implementation, use a geolocation service like MaxMind or IPStack
      // This is a mock implementation
      const mockLocations = [
        { country: 'United States', region: 'California', city: 'San Francisco', latitude: 37.7749, longitude: -122.4194 },
        { country: 'United Kingdom', region: 'England', city: 'London', latitude: 51.5074, longitude: -0.1278 },
        { country: 'UAE', region: 'Dubai', city: 'Dubai', latitude: 25.2048, longitude: 55.2708 }
      ]
      
      return mockLocations[Math.floor(Math.random() * mockLocations.length)]
    } catch (error) {
      console.error('Failed to get location from IP:', error)
      return undefined
    }
  }

  public async exportUserActivity(
    userId: string, 
    type: 'sessions' | 'actions' | 'security',
    format: 'json' | 'csv' = 'json'
  ): Promise<string> {
    let data: any[]

    switch (type) {
      case 'sessions':
        data = this.getUserSessions(userId)
        break
      case 'actions':
        data = this.getUserActions(userId)
        break
      case 'security':
        data = this.getUserSecurityEvents(userId)
        break
      default:
        throw new Error(`Unknown export type: ${type}`)
    }

    if (format === 'json') {
      return JSON.stringify(data, null, 2)
    } else {
      // Convert to CSV format
      if (data.length === 0) return ''
      
      const headers = Object.keys(data[0])
      const csvRows = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header]
            return typeof value === 'string' ? `"${value}"` : value
          }).join(',')
        )
      ]
      
      return csvRows.join('\n')
    }
  }

  // Session timeout management
  public startSessionTimeoutCheck(): void {
    setInterval(() => {
      this.checkSessionTimeouts()
    }, 5 * 60 * 1000) // Check every 5 minutes
  }

  private checkSessionTimeouts(): void {
    const timeoutMs = this.config.sessionTimeout * 60 * 1000
    const now = Date.now()

    this.sessions.forEach((userSessions, userId) => {
      userSessions.forEach(session => {
        if (session.active) {
          const lastActivity = session.startTime.getTime() // In real implementation, track last activity
          if (now - lastActivity > timeoutMs) {
            this.endSession(userId, session.id)
          }
        }
      })
    })
  }
}

// Export singleton instance
export const userActivityService = UserActivityService.getInstance()