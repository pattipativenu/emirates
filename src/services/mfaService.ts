import { 
  MFAMethod, 
  EnhancedUser, 
  AuthenticationInfo,
  SecurityEvent,
  SecurityEventType,
  SecuritySeverity 
} from '@/types/admin'

export interface MFAConfiguration {
  enforced: boolean
  requiredMethods: MFAMethod[]
  fallbackMethods: MFAMethod[]
  gracePeriodDays: number
  maxAttempts: number
  lockoutDurationMinutes: number
  backupCodesCount: number
  totpIssuer: string
  smsProvider?: 'twilio' | 'aws-sns' | 'custom'
  emailProvider?: 'ses' | 'sendgrid' | 'custom'
}

export interface MFAVerificationResult {
  success: boolean
  method: MFAMethod
  error?: string
  remainingAttempts?: number
  lockoutUntil?: Date
  requiresNewMethod?: boolean
}

export interface BackupCode {
  code: string
  used: boolean
  usedAt?: Date
  usedBy?: string
}

export class MFAService {
  private static instance: MFAService
  private config: MFAConfiguration
  private verificationAttempts: Map<string, { count: number; lastAttempt: Date }> = new Map()
  private backupCodes: Map<string, BackupCode[]> = new Map()

  private constructor() {
    this.config = {
      enforced: true,
      requiredMethods: [MFAMethod.TOTP],
      fallbackMethods: [MFAMethod.SMS, MFAMethod.EMAIL],
      gracePeriodDays: 7,
      maxAttempts: 3,
      lockoutDurationMinutes: 15,
      backupCodesCount: 10,
      totpIssuer: 'Emirates PulseOps'
    }
  }

  public static getInstance(): MFAService {
    if (!MFAService.instance) {
      MFAService.instance = new MFAService()
    }
    return MFAService.instance
  }

  // Configuration Management
  public updateConfiguration(config: Partial<MFAConfiguration>): void {
    this.config = { ...this.config, ...config }
  }

  public getConfiguration(): MFAConfiguration {
    return { ...this.config }
  }

  // MFA Enforcement
  public isMFARequired(user: EnhancedUser): boolean {
    if (!this.config.enforced) return false

    // Check if user is in grace period
    const accountAge = Date.now() - user.createdAt.getTime()
    const gracePeriodMs = this.config.gracePeriodDays * 24 * 60 * 60 * 1000
    
    if (accountAge < gracePeriodMs) return false

    // Check if user has required MFA methods
    const userMethods = user.authentication.mfaMethods || []
    const hasRequiredMethod = this.config.requiredMethods.some(method => 
      userMethods.includes(method)
    )

    return !hasRequiredMethod
  }

  public getMFARequirements(user: EnhancedUser): {
    required: boolean
    missingMethods: MFAMethod[]
    gracePeriodRemaining?: number
  } {
    const required = this.isMFARequired(user)
    const userMethods = user.authentication.mfaMethods || []
    const missingMethods = this.config.requiredMethods.filter(method => 
      !userMethods.includes(method)
    )

    let gracePeriodRemaining: number | undefined
    if (required) {
      const accountAge = Date.now() - user.createdAt.getTime()
      const gracePeriodMs = this.config.gracePeriodDays * 24 * 60 * 60 * 1000
      gracePeriodRemaining = Math.max(0, gracePeriodMs - accountAge)
    }

    return {
      required,
      missingMethods,
      gracePeriodRemaining
    }
  }

  // TOTP Management
  public generateTOTPSecret(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let secret = ''
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return secret
  }

  public generateTOTPQRCode(secret: string, userEmail: string): string {
    const label = `${this.config.totpIssuer}:${userEmail}`
    return `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(this.config.totpIssuer)}`
  }

  public async verifyTOTPCode(secret: string, code: string, window: number = 1): Promise<boolean> {
    // In a real implementation, use a proper TOTP library like 'otplib'
    // This is a simplified mock implementation
    const timeStep = Math.floor(Date.now() / 30000)
    
    for (let i = -window; i <= window; i++) {
      const expectedCode = this.generateTOTPCode(secret, timeStep + i)
      if (expectedCode === code) {
        return true
      }
    }
    
    return false
  }

  private generateTOTPCode(secret: string, timeStep: number): string {
    // Mock TOTP generation - use a proper library in production
    const hash = this.simpleHash(secret + timeStep.toString())
    return (hash % 1000000).toString().padStart(6, '0')
  }

  private simpleHash(str: string): number {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash)
  }

  // SMS/Email Verification
  public async sendSMSCode(phoneNumber: string, code: string): Promise<boolean> {
    try {
      // In a real implementation, integrate with SMS provider
      console.log(`Sending SMS code ${code} to ${phoneNumber}`)
      
      // Mock successful send
      return true
    } catch (error) {
      console.error('Failed to send SMS:', error)
      return false
    }
  }

  public async sendEmailCode(email: string, code: string): Promise<boolean> {
    try {
      // In a real implementation, integrate with email provider
      console.log(`Sending email code ${code} to ${email}`)
      
      // Mock successful send
      return true
    } catch (error) {
      console.error('Failed to send email:', error)
      return false
    }
  }

  public generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  // Verification Attempts Management
  public async verifyMFA(
    userId: string, 
    method: MFAMethod, 
    code: string, 
    context?: any
  ): Promise<MFAVerificationResult> {
    // Check if user is locked out
    const attempts = this.verificationAttempts.get(userId)
    if (attempts && this.isUserLockedOut(userId)) {
      const lockoutUntil = new Date(attempts.lastAttempt.getTime() + this.config.lockoutDurationMinutes * 60000)
      return {
        success: false,
        method,
        error: 'Account temporarily locked due to too many failed attempts',
        lockoutUntil
      }
    }

    let verificationSuccess = false

    try {
      switch (method) {
        case MFAMethod.TOTP:
          verificationSuccess = await this.verifyTOTPCode(context?.secret || '', code)
          break
        case MFAMethod.SMS:
        case MFAMethod.EMAIL:
          // In a real implementation, verify against stored code
          verificationSuccess = code === context?.expectedCode
          break
        case MFAMethod.HARDWARE_TOKEN:
          verificationSuccess = await this.verifyHardwareToken(context?.credential)
          break
        case MFAMethod.BIOMETRIC:
          verificationSuccess = await this.verifyBiometric(context?.biometricData)
          break
        default:
          verificationSuccess = false
      }

      if (verificationSuccess) {
        // Clear failed attempts on success
        this.verificationAttempts.delete(userId)
        
        // Log successful verification
        this.logSecurityEvent(userId, {
          type: SecurityEventType.LOGIN_SUCCESS,
          severity: SecuritySeverity.LOW,
          details: { mfaMethod: method }
        })

        return { success: true, method }
      } else {
        // Increment failed attempts
        this.incrementFailedAttempts(userId)
        const currentAttempts = this.verificationAttempts.get(userId)!
        const remainingAttempts = Math.max(0, this.config.maxAttempts - currentAttempts.count)

        // Log failed verification
        this.logSecurityEvent(userId, {
          type: SecurityEventType.LOGIN_FAILURE,
          severity: remainingAttempts === 0 ? SecuritySeverity.HIGH : SecuritySeverity.MEDIUM,
          details: { mfaMethod: method, remainingAttempts }
        })

        return {
          success: false,
          method,
          error: 'Invalid verification code',
          remainingAttempts
        }
      }
    } catch (error) {
      return {
        success: false,
        method,
        error: 'Verification failed due to technical error'
      }
    }
  }

  private incrementFailedAttempts(userId: string): void {
    const current = this.verificationAttempts.get(userId) || { count: 0, lastAttempt: new Date() }
    this.verificationAttempts.set(userId, {
      count: current.count + 1,
      lastAttempt: new Date()
    })
  }

  private isUserLockedOut(userId: string): boolean {
    const attempts = this.verificationAttempts.get(userId)
    if (!attempts || attempts.count < this.config.maxAttempts) return false

    const lockoutDuration = this.config.lockoutDurationMinutes * 60000
    const timeSinceLastAttempt = Date.now() - attempts.lastAttempt.getTime()
    
    return timeSinceLastAttempt < lockoutDuration
  }

  // Hardware Token Verification (WebAuthn)
  private async verifyHardwareToken(credential: any): Promise<boolean> {
    try {
      // In a real implementation, verify WebAuthn credential
      return credential && credential.type === 'public-key'
    } catch (error) {
      return false
    }
  }

  // Biometric Verification
  private async verifyBiometric(biometricData: any): Promise<boolean> {
    try {
      // In a real implementation, verify biometric data
      return biometricData && biometricData.verified === true
    } catch (error) {
      return false
    }
  }

  // Backup Codes Management
  public generateBackupCodes(userId: string): string[] {
    const codes: BackupCode[] = []
    
    for (let i = 0; i < this.config.backupCodesCount; i++) {
      const code = this.generateBackupCode()
      codes.push({
        code,
        used: false
      })
    }
    
    this.backupCodes.set(userId, codes)
    return codes.map(c => c.code)
  }

  private generateBackupCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 8; i++) {
      if (i === 4) code += '-' // Add separator in middle
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  }

  public async verifyBackupCode(userId: string, inputCode: string): Promise<boolean> {
    const userCodes = this.backupCodes.get(userId) || []
    const code = userCodes.find(c => c.code === inputCode.toUpperCase() && !c.used)
    
    if (code) {
      code.used = true
      code.usedAt = new Date()
      code.usedBy = userId
      
      // Log backup code usage
      this.logSecurityEvent(userId, {
        type: SecurityEventType.LOGIN_SUCCESS,
        severity: SecuritySeverity.MEDIUM,
        details: { method: 'backup_code' }
      })
      
      return true
    }
    
    return false
  }

  public getBackupCodeStatus(userId: string): { total: number; used: number; remaining: number } {
    const codes = this.backupCodes.get(userId) || []
    const used = codes.filter(c => c.used).length
    
    return {
      total: codes.length,
      used,
      remaining: codes.length - used
    }
  }

  public revokeBackupCodes(userId: string): void {
    this.backupCodes.delete(userId)
  }

  // Fallback Mechanisms
  public getAvailableFallbackMethods(user: EnhancedUser): MFAMethod[] {
    const userMethods = user.authentication.mfaMethods || []
    return this.config.fallbackMethods.filter(method => userMethods.includes(method))
  }

  public canBypassMFA(user: EnhancedUser, reason: string): boolean {
    // Define bypass conditions (emergency access, admin override, etc.)
    const emergencyReasons = ['account_recovery', 'emergency_access', 'admin_override']
    
    // Check if user has emergency access role
    const hasEmergencyRole = user.authorization.primaryRole.name === 'emergency_coordinator' ||
                           user.authorization.additionalRoles.some(role => 
                             role.name === 'emergency_coordinator'
                           )
    
    return emergencyReasons.includes(reason) && hasEmergencyRole
  }

  // Security Event Logging
  private logSecurityEvent(userId: string, event: Partial<SecurityEvent>): void {
    const securityEvent: SecurityEvent = {
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: event.type || SecurityEventType.LOGIN_ATTEMPT,
      severity: event.severity || SecuritySeverity.LOW,
      userId,
      ipAddress: event.ipAddress || 'unknown',
      userAgent: event.userAgent || 'unknown',
      timestamp: new Date(),
      details: event.details || {},
      riskScore: this.calculateRiskScore(event),
      resolved: false
    }
    
    // In a real implementation, persist to database or send to monitoring system
    console.log('Security Event:', securityEvent)
  }

  private calculateRiskScore(event: Partial<SecurityEvent>): number {
    let score = 0
    
    // Base score by event type
    switch (event.type) {
      case SecurityEventType.LOGIN_FAILURE:
        score += 30
        break
      case SecurityEventType.ACCOUNT_LOCKOUT:
        score += 70
        break
      case SecurityEventType.MFA_BYPASS:
        score += 50
        break
      default:
        score += 10
    }
    
    // Adjust by severity
    switch (event.severity) {
      case SecuritySeverity.CRITICAL:
        score *= 2
        break
      case SecuritySeverity.HIGH:
        score *= 1.5
        break
      case SecuritySeverity.MEDIUM:
        score *= 1.2
        break
    }
    
    return Math.min(100, score)
  }

  // Administrative Functions
  public resetUserMFA(userId: string, adminId: string): void {
    // Clear verification attempts
    this.verificationAttempts.delete(userId)
    
    // Revoke backup codes
    this.revokeBackupCodes(userId)
    
    // Log admin action
    this.logSecurityEvent(userId, {
      type: SecurityEventType.SYSTEM_CHANGE,
      severity: SecuritySeverity.HIGH,
      details: { 
        action: 'mfa_reset',
        performedBy: adminId
      }
    })
  }

  public getMFAStatistics(): {
    totalUsers: number
    mfaEnabledUsers: number
    methodDistribution: Record<MFAMethod, number>
    failedAttempts: number
    lockedAccounts: number
  } {
    // In a real implementation, query from database
    return {
      totalUsers: 0,
      mfaEnabledUsers: 0,
      methodDistribution: {
        [MFAMethod.TOTP]: 0,
        [MFAMethod.SMS]: 0,
        [MFAMethod.EMAIL]: 0,
        [MFAMethod.HARDWARE_TOKEN]: 0,
        [MFAMethod.BIOMETRIC]: 0
      },
      failedAttempts: this.verificationAttempts.size,
      lockedAccounts: Array.from(this.verificationAttempts.values())
        .filter(attempts => attempts.count >= this.config.maxAttempts).length
    }
  }
}

// Export singleton instance
export const mfaService = MFAService.getInstance()