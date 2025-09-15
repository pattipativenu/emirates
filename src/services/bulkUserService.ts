import { 
  BulkUserOperation,
  BulkOperationType,
  BulkOperationStatus,
  BulkOperationResult,
  UserImportData,
  UserExportData,
  EnhancedUser,
  AirlineRole,
  UserStatus
} from '@/types/admin'

export interface BulkOperationProgress {
  operationId: string
  processed: number
  total: number
  currentUser?: string
  errors: string[]
}

export class BulkUserService {
  private static instance: BulkUserService
  private operations: Map<string, BulkUserOperation> = new Map()
  private progressCallbacks: Map<string, (progress: BulkOperationProgress) => void> = new Map()

  private constructor() {}

  public static getInstance(): BulkUserService {
    if (!BulkUserService.instance) {
      BulkUserService.instance = new BulkUserService()
    }
    return BulkUserService.instance
  }

  // Import Operations
  public async importUsers(
    data: UserImportData[], 
    initiatedBy: string,
    onProgress?: (progress: BulkOperationProgress) => void
  ): Promise<BulkUserOperation> {
    const operation: BulkUserOperation = {
      id: `import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: BulkOperationType.IMPORT,
      users: [], // Will be populated as users are created
      parameters: { importData: data },
      initiatedBy,
      initiatedAt: new Date(),
      status: BulkOperationStatus.IN_PROGRESS,
      progress: 0,
      results: []
    }

    this.operations.set(operation.id, operation)
    
    if (onProgress) {
      this.progressCallbacks.set(operation.id, onProgress)
    }

    // Process import asynchronously
    this.processImport(operation, data)

    return operation
  }

  private async processImport(operation: BulkUserOperation, data: UserImportData[]): Promise<void> {
    const results: BulkOperationResult[] = []
    let processed = 0

    try {
      for (const userData of data) {
        try {
          // Simulate user creation - in real implementation, call user creation API
          const userId = await this.createUserFromImportData(userData)
          
          results.push({
            userId,
            status: 'success',
            details: { email: userData.email }
          })

          operation.users.push(userId)
          processed++
          
          // Update progress
          operation.progress = Math.round((processed / data.length) * 100)
          this.updateProgress(operation.id, processed, data.length, userData.email)
          
          // Simulate processing delay
          await new Promise(resolve => setTimeout(resolve, 100))
          
        } catch (error) {
          results.push({
            userId: userData.email, // Use email as identifier for failed imports
            status: 'failure',
            error: error instanceof Error ? error.message : 'Unknown error',
            details: { email: userData.email }
          })
          processed++
        }
      }

      operation.status = BulkOperationStatus.COMPLETED
      operation.completedAt = new Date()
      
    } catch (error) {
      operation.status = BulkOperationStatus.FAILED
      operation.completedAt = new Date()
    }

    operation.results = results
    this.progressCallbacks.delete(operation.id)
  }

  private async createUserFromImportData(data: UserImportData): Promise<string> {
    // Mock user creation - in real implementation, integrate with user management API
    const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // Simulate potential failures
    if (Math.random() < 0.1) { // 10% failure rate for demo
      throw new Error('Failed to create user account')
    }
    
    return userId
  }

  // Export Operations
  public async exportUsers(
    users: EnhancedUser[], 
    userIds: string[],
    initiatedBy: string
  ): Promise<UserExportData[]> {
    const filteredUsers = userIds.length > 0 
      ? users.filter(u => userIds.includes(u.id))
      : users

    return filteredUsers.map(user => ({
      id: user.id,
      firstName: user.personalInfo.firstName,
      lastName: user.personalInfo.lastName,
      email: user.personalInfo.email,
      employeeId: user.personalInfo.employeeId,
      role: user.authorization.primaryRole.name,
      department: user.personalInfo.department || '',
      phone: user.personalInfo.phone || '',
      location: user.personalInfo.location || '',
      status: user.status,
      lastLogin: user.authentication.lastLogin || new Date(),
      createdAt: user.createdAt,
      permissions: user.authorization.effectivePermissions.map(p => `${p.resource}:${p.action}`)
    }))
  }

  // Bulk Operations
  public async performBulkOperation(
    type: BulkOperationType,
    userIds: string[],
    parameters: Record<string, any>,
    initiatedBy: string,
    onProgress?: (progress: BulkOperationProgress) => void
  ): Promise<BulkUserOperation> {
    const operation: BulkUserOperation = {
      id: `bulk-${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      users: userIds,
      parameters,
      initiatedBy,
      initiatedAt: new Date(),
      status: BulkOperationStatus.IN_PROGRESS,
      progress: 0,
      results: []
    }

    this.operations.set(operation.id, operation)
    
    if (onProgress) {
      this.progressCallbacks.set(operation.id, onProgress)
    }

    // Process operation asynchronously
    this.processBulkOperation(operation)

    return operation
  }

  private async processBulkOperation(operation: BulkUserOperation): Promise<void> {
    const results: BulkOperationResult[] = []
    let processed = 0

    try {
      for (const userId of operation.users) {
        try {
          await this.performSingleUserOperation(operation.type, userId, operation.parameters)
          
          results.push({
            userId,
            status: 'success'
          })
          
        } catch (error) {
          results.push({
            userId,
            status: 'failure',
            error: error instanceof Error ? error.message : 'Unknown error'
          })
        }

        processed++
        operation.progress = Math.round((processed / operation.users.length) * 100)
        this.updateProgress(operation.id, processed, operation.users.length, userId)
        
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 200))
      }

      operation.status = BulkOperationStatus.COMPLETED
      operation.completedAt = new Date()
      
    } catch (error) {
      operation.status = BulkOperationStatus.FAILED
      operation.completedAt = new Date()
    }

    operation.results = results
    this.progressCallbacks.delete(operation.id)
  }

  private async performSingleUserOperation(
    type: BulkOperationType, 
    userId: string, 
    parameters: Record<string, any>
  ): Promise<void> {
    // Simulate operation processing
    switch (type) {
      case BulkOperationType.ACTIVATE:
        await this.activateUser(userId)
        break
      case BulkOperationType.DEACTIVATE:
        await this.deactivateUser(userId)
        break
      case BulkOperationType.PASSWORD_RESET:
        await this.resetUserPassword(userId)
        break
      case BulkOperationType.ROLE_ASSIGNMENT:
        await this.assignRole(userId, parameters.roleId, parameters.scope)
        break
      case BulkOperationType.PERMISSION_UPDATE:
        await this.updatePermissions(userId, parameters.permissions)
        break
      case BulkOperationType.MFA_ENABLE:
        await this.enableMFA(userId)
        break
      default:
        throw new Error(`Unsupported operation type: ${type}`)
    }
  }

  private async activateUser(userId: string): Promise<void> {
    // Mock user activation
    if (Math.random() < 0.05) { // 5% failure rate
      throw new Error('Failed to activate user account')
    }
  }

  private async deactivateUser(userId: string): Promise<void> {
    // Mock user deactivation
    if (Math.random() < 0.05) { // 5% failure rate
      throw new Error('Failed to deactivate user account')
    }
  }

  private async resetUserPassword(userId: string): Promise<void> {
    // Mock password reset
    if (Math.random() < 0.03) { // 3% failure rate
      throw new Error('Failed to send password reset email')
    }
  }

  private async assignRole(userId: string, roleId: string, scope?: any): Promise<void> {
    // Mock role assignment
    if (Math.random() < 0.08) { // 8% failure rate
      throw new Error('Failed to assign role to user')
    }
  }

  private async updatePermissions(userId: string, permissions: any[]): Promise<void> {
    // Mock permission update
    if (Math.random() < 0.06) { // 6% failure rate
      throw new Error('Failed to update user permissions')
    }
  }

  private async enableMFA(userId: string): Promise<void> {
    // Mock MFA enablement
    if (Math.random() < 0.04) { // 4% failure rate
      throw new Error('Failed to enable MFA for user')
    }
  }

  // Operation Management
  public getOperation(operationId: string): BulkUserOperation | undefined {
    return this.operations.get(operationId)
  }

  public getAllOperations(): BulkUserOperation[] {
    return Array.from(this.operations.values())
      .sort((a, b) => b.initiatedAt.getTime() - a.initiatedAt.getTime())
  }

  public getOperationsByType(type: BulkOperationType): BulkUserOperation[] {
    return Array.from(this.operations.values())
      .filter(op => op.type === type)
      .sort((a, b) => b.initiatedAt.getTime() - a.initiatedAt.getTime())
  }

  public getOperationsByStatus(status: BulkOperationStatus): BulkUserOperation[] {
    return Array.from(this.operations.values())
      .filter(op => op.status === status)
      .sort((a, b) => b.initiatedAt.getTime() - a.initiatedAt.getTime())
  }

  public cancelOperation(operationId: string): boolean {
    const operation = this.operations.get(operationId)
    if (!operation || operation.status !== BulkOperationStatus.IN_PROGRESS) {
      return false
    }

    operation.status = BulkOperationStatus.CANCELLED
    operation.completedAt = new Date()
    this.progressCallbacks.delete(operationId)
    
    return true
  }

  private updateProgress(
    operationId: string, 
    processed: number, 
    total: number, 
    currentUser?: string
  ): void {
    const callback = this.progressCallbacks.get(operationId)
    if (callback) {
      callback({
        operationId,
        processed,
        total,
        currentUser,
        errors: []
      })
    }
  }

  // Validation and Utilities
  public validateImportData(data: UserImportData[]): {
    valid: boolean
    errors: { row: number; field: string; message: string }[]
    warnings: { row: number; message: string }[]
  } {
    const errors: { row: number; field: string; message: string }[] = []
    const warnings: { row: number; message: string }[] = []

    data.forEach((user, index) => {
      const row = index + 1

      // Required field validation
      if (!user.firstName?.trim()) {
        errors.push({ row, field: 'firstName', message: 'First name is required' })
      }
      if (!user.lastName?.trim()) {
        errors.push({ row, field: 'lastName', message: 'Last name is required' })
      }
      if (!user.email?.trim()) {
        errors.push({ row, field: 'email', message: 'Email is required' })
      }
      if (!user.employeeId?.trim()) {
        errors.push({ row, field: 'employeeId', message: 'Employee ID is required' })
      }
      if (!user.role?.trim()) {
        errors.push({ row, field: 'role', message: 'Role is required' })
      }

      // Format validation
      if (user.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
        errors.push({ row, field: 'email', message: 'Invalid email format' })
      }

      if (user.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(user.phone.replace(/[\s\-\(\)]/g, ''))) {
        warnings.push({ row, message: 'Phone number format may be invalid' })
      }

      // Length validation
      if (user.firstName && user.firstName.length > 50) {
        errors.push({ row, field: 'firstName', message: 'First name too long (max 50 characters)' })
      }
      if (user.lastName && user.lastName.length > 50) {
        errors.push({ row, field: 'lastName', message: 'Last name too long (max 50 characters)' })
      }
      if (user.email && user.email.length > 255) {
        errors.push({ row, field: 'email', message: 'Email too long (max 255 characters)' })
      }
    })

    // Check for duplicate emails within the import data
    const emailCounts = data.reduce((acc, user, index) => {
      if (user.email) {
        if (!acc[user.email]) {
          acc[user.email] = []
        }
        acc[user.email].push(index + 1)
      }
      return acc
    }, {} as Record<string, number[]>)

    Object.entries(emailCounts).forEach(([email, rows]) => {
      if (rows.length > 1) {
        rows.forEach(row => {
          errors.push({ row, field: 'email', message: `Duplicate email: ${email}` })
        })
      }
    })

    return {
      valid: errors.length === 0,
      errors,
      warnings
    }
  }

  public generateImportTemplate(): string {
    const headers = [
      'firstName',
      'lastName', 
      'email',
      'employeeId',
      'role',
      'department',
      'phone',
      'location'
    ]

    const sampleData = [
      [
        'John',
        'Doe',
        'john.doe@emirates.com',
        'EK001',
        'operations_manager',
        'Flight Operations',
        '+971501234567',
        'Dubai'
      ],
      [
        'Jane',
        'Smith',
        'jane.smith@emirates.com',
        'EK002',
        'dispatcher',
        'Flight Operations',
        '+971507654321',
        'Dubai'
      ]
    ]

    const csvContent = [
      headers.join(','),
      ...sampleData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    return csvContent
  }

  public getOperationStatistics(): {
    totalOperations: number
    completedOperations: number
    failedOperations: number
    inProgressOperations: number
    totalUsersProcessed: number
    averageProcessingTime: number
    operationsByType: Record<BulkOperationType, number>
  } {
    const operations = Array.from(this.operations.values())
    
    const stats = {
      totalOperations: operations.length,
      completedOperations: operations.filter(op => op.status === BulkOperationStatus.COMPLETED).length,
      failedOperations: operations.filter(op => op.status === BulkOperationStatus.FAILED).length,
      inProgressOperations: operations.filter(op => op.status === BulkOperationStatus.IN_PROGRESS).length,
      totalUsersProcessed: operations.reduce((sum, op) => sum + op.users.length, 0),
      averageProcessingTime: 0,
      operationsByType: {} as Record<BulkOperationType, number>
    }

    // Calculate average processing time for completed operations
    const completedOps = operations.filter(op => op.status === BulkOperationStatus.COMPLETED && op.completedAt)
    if (completedOps.length > 0) {
      const totalTime = completedOps.reduce((sum, op) => {
        const duration = op.completedAt!.getTime() - op.initiatedAt.getTime()
        return sum + duration
      }, 0)
      stats.averageProcessingTime = totalTime / completedOps.length
    }

    // Count operations by type
    Object.values(BulkOperationType).forEach(type => {
      stats.operationsByType[type] = operations.filter(op => op.type === type).length
    })

    return stats
  }

  // Cleanup old operations
  public cleanupOldOperations(daysToKeep: number = 30): number {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

    let removedCount = 0
    this.operations.forEach((operation, id) => {
      if (operation.initiatedAt < cutoffDate && operation.status !== BulkOperationStatus.IN_PROGRESS) {
        this.operations.delete(id)
        removedCount++
      }
    })

    return removedCount
  }
}

// Export singleton instance
export const bulkUserService = BulkUserService.getInstance()