import { 
  AirlineRole, 
  AirlineRoleName, 
  Permission, 
  RoleAssignment, 
  RoleTemplate,
  AccessLevel,
  ResourceType,
  ActionType,
  EnhancedUser
} from '@/types/admin'
import { ROLE_PERMISSIONS } from '@/hooks/usePermissions'

export class RoleManagementService {
  private static instance: RoleManagementService
  private roles: Map<string, AirlineRole> = new Map()
  private assignments: Map<string, RoleAssignment[]> = new Map()
  private templates: RoleTemplate[] = []

  private constructor() {
    this.initializeDefaultRoles()
    this.initializeRoleTemplates()
  }

  public static getInstance(): RoleManagementService {
    if (!RoleManagementService.instance) {
      RoleManagementService.instance = new RoleManagementService()
    }
    return RoleManagementService.instance
  }

  // Initialize default airline roles
  private initializeDefaultRoles(): void {
    const defaultRoles: AirlineRole[] = [
      {
        id: 'role-admin',
        name: AirlineRoleName.ADMIN,
        displayName: 'System Administrator',
        description: 'Full system access with all administrative privileges',
        permissions: ROLE_PERMISSIONS.ADMIN,
        accessLevel: AccessLevel.GLOBAL,
        restrictions: [],
        hierarchy: 10,
        canDelegate: true,
        maxDelegationLevel: 5
      },
      {
        id: 'role-ops-manager',
        name: AirlineRoleName.OPERATIONS_MANAGER,
        displayName: 'Operations Manager',
        description: 'Manages flight operations, crew scheduling, and operational decisions',
        permissions: ROLE_PERMISSIONS.OPERATIONS_MANAGER,
        accessLevel: AccessLevel.REGIONAL,
        restrictions: [],
        hierarchy: 8,
        canDelegate: true,
        maxDelegationLevel: 3
      },
      {
        id: 'role-dispatcher',
        name: AirlineRoleName.DISPATCHER,
        displayName: 'Flight Dispatcher',
        description: 'Manages flight planning, routing, and operational coordination',
        permissions: ROLE_PERMISSIONS.DISPATCHER,
        accessLevel: AccessLevel.REGIONAL,
        restrictions: [],
        hierarchy: 7,
        canDelegate: false,
        maxDelegationLevel: 0
      },
      {
        id: 'role-station-manager',
        name: AirlineRoleName.STATION_MANAGER,
        displayName: 'Station Manager',
        description: 'Manages airport-specific operations and ground services',
        permissions: ROLE_PERMISSIONS.STATION_MANAGER,
        accessLevel: AccessLevel.STATION,
        restrictions: [],
        hierarchy: 6,
        canDelegate: true,
        maxDelegationLevel: 2
      },
      {
        id: 'role-crew-scheduler',
        name: AirlineRoleName.CREW_SCHEDULER,
        displayName: 'Crew Scheduler',
        description: 'Manages crew assignments, scheduling, and availability',
        permissions: [
          { id: 'crew-read', resource: ResourceType.CREW, action: ActionType.READ },
          { id: 'crew-update', resource: ResourceType.CREW, action: ActionType.UPDATE },
          { id: 'crew-create', resource: ResourceType.CREW, action: ActionType.CREATE },
          { id: 'flights-read', resource: ResourceType.FLIGHTS, action: ActionType.READ },
          { id: 'reports-read', resource: ResourceType.REPORTS, action: ActionType.READ }
        ],
        accessLevel: AccessLevel.REGIONAL,
        restrictions: [],
        hierarchy: 5,
        canDelegate: false,
        maxDelegationLevel: 0
      },
      {
        id: 'role-safety-officer',
        name: AirlineRoleName.SAFETY_OFFICER,
        displayName: 'Safety Officer',
        description: 'Monitors safety compliance and manages safety-related incidents',
        permissions: [
          { id: 'alerts-read', resource: ResourceType.ALERTS, action: ActionType.READ },
          { id: 'alerts-create', resource: ResourceType.ALERTS, action: ActionType.CREATE },
          { id: 'compliance-read', resource: ResourceType.COMPLIANCE, action: ActionType.READ },
          { id: 'compliance-update', resource: ResourceType.COMPLIANCE, action: ActionType.UPDATE },
          { id: 'reports-read', resource: ResourceType.REPORTS, action: ActionType.READ },
          { id: 'reports-create', resource: ResourceType.REPORTS, action: ActionType.CREATE }
        ],
        accessLevel: AccessLevel.GLOBAL,
        restrictions: [],
        hierarchy: 7,
        canDelegate: false,
        maxDelegationLevel: 0
      },
      {
        id: 'role-maintenance-coordinator',
        name: AirlineRoleName.MAINTENANCE_COORDINATOR,
        displayName: 'Maintenance Coordinator',
        description: 'Coordinates aircraft maintenance and technical operations',
        permissions: [
          { id: 'aircraft-read', resource: ResourceType.AIRCRAFT, action: ActionType.READ },
          { id: 'aircraft-update', resource: ResourceType.AIRCRAFT, action: ActionType.UPDATE },
          { id: 'alerts-read', resource: ResourceType.ALERTS, action: ActionType.READ },
          { id: 'alerts-create', resource: ResourceType.ALERTS, action: ActionType.CREATE },
          { id: 'reports-read', resource: ResourceType.REPORTS, action: ActionType.READ }
        ],
        accessLevel: AccessLevel.REGIONAL,
        restrictions: [],
        hierarchy: 6,
        canDelegate: false,
        maxDelegationLevel: 0
      },
      {
        id: 'role-ground-ops',
        name: AirlineRoleName.GROUND_OPERATIONS,
        displayName: 'Ground Operations',
        description: 'Manages ground handling, baggage, and terminal operations',
        permissions: [
          { id: 'flights-read', resource: ResourceType.FLIGHTS, action: ActionType.READ },
          { id: 'alerts-read', resource: ResourceType.ALERTS, action: ActionType.READ },
          { id: 'reports-read', resource: ResourceType.REPORTS, action: ActionType.READ }
        ],
        accessLevel: AccessLevel.STATION,
        restrictions: [],
        hierarchy: 4,
        canDelegate: false,
        maxDelegationLevel: 0
      },
      {
        id: 'role-emergency-coordinator',
        name: AirlineRoleName.EMERGENCY_COORDINATOR,
        displayName: 'Emergency Coordinator',
        description: 'Manages emergency response and crisis situations',
        permissions: [
          { id: 'emergency-read', resource: ResourceType.EMERGENCY_CONSOLE, action: ActionType.READ },
          { id: 'emergency-execute', resource: ResourceType.EMERGENCY_CONSOLE, action: ActionType.EXECUTE },
          { id: 'alerts-read', resource: ResourceType.ALERTS, action: ActionType.READ },
          { id: 'alerts-create', resource: ResourceType.ALERTS, action: ActionType.CREATE },
          { id: 'alerts-override', resource: ResourceType.ALERTS, action: ActionType.OVERRIDE },
          { id: 'crew-read', resource: ResourceType.CREW, action: ActionType.READ },
          { id: 'flights-read', resource: ResourceType.FLIGHTS, action: ActionType.READ },
          { id: 'flights-update', resource: ResourceType.FLIGHTS, action: ActionType.UPDATE }
        ],
        accessLevel: AccessLevel.GLOBAL,
        restrictions: [],
        hierarchy: 9,
        canDelegate: true,
        maxDelegationLevel: 2
      },
      {
        id: 'role-viewer',
        name: AirlineRoleName.VIEWER,
        displayName: 'Viewer',
        description: 'Read-only access to operational data and reports',
        permissions: ROLE_PERMISSIONS.VIEWER,
        accessLevel: AccessLevel.DEPARTMENT,
        restrictions: [],
        hierarchy: 1,
        canDelegate: false,
        maxDelegationLevel: 0
      }
    ]

    defaultRoles.forEach(role => {
      this.roles.set(role.id, role)
    })
  }

  // Initialize role templates for common use cases
  private initializeRoleTemplates(): void {
    this.templates = [
      {
        id: 'template-regional-ops',
        name: 'Regional Operations Manager',
        description: 'Template for regional operations management with crew and flight oversight',
        baseRole: AirlineRoleName.OPERATIONS_MANAGER,
        permissions: ROLE_PERMISSIONS.OPERATIONS_MANAGER,
        commonUseCase: 'Managing operations for a specific geographic region',
        category: 'operational'
      },
      {
        id: 'template-station-supervisor',
        name: 'Station Supervisor',
        description: 'Template for airport station supervision with ground operations focus',
        baseRole: AirlineRoleName.STATION_MANAGER,
        permissions: ROLE_PERMISSIONS.STATION_MANAGER,
        commonUseCase: 'Supervising ground operations at a specific airport',
        category: 'operational'
      },
      {
        id: 'template-safety-auditor',
        name: 'Safety Auditor',
        description: 'Template for safety compliance auditing and monitoring',
        baseRole: AirlineRoleName.SAFETY_OFFICER,
        permissions: [
          { id: 'compliance-read', resource: ResourceType.COMPLIANCE, action: ActionType.READ },
          { id: 'compliance-update', resource: ResourceType.COMPLIANCE, action: ActionType.UPDATE },
          { id: 'reports-read', resource: ResourceType.REPORTS, action: ActionType.READ },
          { id: 'reports-create', resource: ResourceType.REPORTS, action: ActionType.CREATE },
          { id: 'alerts-read', resource: ResourceType.ALERTS, action: ActionType.READ }
        ],
        commonUseCase: 'Conducting safety audits and compliance monitoring',
        category: 'safety'
      },
      {
        id: 'template-tech-admin',
        name: 'Technical Administrator',
        description: 'Template for technical system administration and integration management',
        baseRole: AirlineRoleName.ADMIN,
        permissions: [
          { id: 'system-read', resource: ResourceType.SYSTEM_HEALTH, action: ActionType.READ },
          { id: 'system-update', resource: ResourceType.SYSTEM_HEALTH, action: ActionType.UPDATE },
          { id: 'integrations-read', resource: ResourceType.INTEGRATIONS, action: ActionType.READ },
          { id: 'integrations-update', resource: ResourceType.INTEGRATIONS, action: ActionType.UPDATE },
          { id: 'ai-models-read', resource: ResourceType.AI_MODELS, action: ActionType.READ },
          { id: 'ai-models-update', resource: ResourceType.AI_MODELS, action: ActionType.UPDATE }
        ],
        commonUseCase: 'Managing technical systems and integrations',
        category: 'technical'
      }
    ]
  }

  // Role management methods
  public getAllRoles(): AirlineRole[] {
    return Array.from(this.roles.values())
  }

  public getRoleById(roleId: string): AirlineRole | undefined {
    return this.roles.get(roleId)
  }

  public getRoleByName(roleName: AirlineRoleName): AirlineRole | undefined {
    return Array.from(this.roles.values()).find(role => role.name === roleName)
  }

  public createRole(roleData: Omit<AirlineRole, 'id'>): AirlineRole {
    const role: AirlineRole = {
      id: `role-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...roleData
    }
    
    this.roles.set(role.id, role)
    return role
  }

  public updateRole(roleId: string, updates: Partial<AirlineRole>): AirlineRole | null {
    const existingRole = this.roles.get(roleId)
    if (!existingRole) return null

    const updatedRole = { ...existingRole, ...updates }
    this.roles.set(roleId, updatedRole)
    return updatedRole
  }

  public deleteRole(roleId: string): boolean {
    return this.roles.delete(roleId)
  }

  // Role assignment methods
  public getUserRoleAssignments(userId: string): RoleAssignment[] {
    return this.assignments.get(userId) || []
  }

  public assignRole(assignment: Omit<RoleAssignment, 'id'>): RoleAssignment {
    const roleAssignment: RoleAssignment = {
      id: `assignment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...assignment
    }

    const userAssignments = this.assignments.get(assignment.userId) || []
    userAssignments.push(roleAssignment)
    this.assignments.set(assignment.userId, userAssignments)

    return roleAssignment
  }

  public revokeRole(assignmentId: string, userId: string): boolean {
    const userAssignments = this.assignments.get(userId) || []
    const index = userAssignments.findIndex(a => a.id === assignmentId)
    
    if (index === -1) return false

    userAssignments.splice(index, 1)
    this.assignments.set(userId, userAssignments)
    return true
  }

  public updateRoleAssignment(
    assignmentId: string, 
    userId: string, 
    updates: Partial<RoleAssignment>
  ): RoleAssignment | null {
    const userAssignments = this.assignments.get(userId) || []
    const assignment = userAssignments.find(a => a.id === assignmentId)
    
    if (!assignment) return null

    Object.assign(assignment, updates)
    return assignment
  }

  // Role template methods
  public getRoleTemplates(): RoleTemplate[] {
    return this.templates
  }

  public getTemplatesByCategory(category: RoleTemplate['category']): RoleTemplate[] {
    return this.templates.filter(template => template.category === category)
  }

  public createRoleFromTemplate(templateId: string, customizations?: Partial<AirlineRole>): AirlineRole | null {
    const template = this.templates.find(t => t.id === templateId)
    if (!template) return null

    const baseRole = this.getRoleByName(template.baseRole)
    if (!baseRole) return null

    return this.createRole({
      name: template.baseRole,
      displayName: customizations?.displayName || template.name,
      description: customizations?.description || template.description,
      permissions: customizations?.permissions || template.permissions,
      accessLevel: customizations?.accessLevel || baseRole.accessLevel,
      restrictions: customizations?.restrictions || [],
      hierarchy: customizations?.hierarchy || baseRole.hierarchy,
      canDelegate: customizations?.canDelegate ?? baseRole.canDelegate,
      maxDelegationLevel: customizations?.maxDelegationLevel ?? baseRole.maxDelegationLevel
    })
  }

  // Permission validation methods
  public validateRolePermissions(role: AirlineRole): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    // Check for duplicate permissions
    const permissionKeys = role.permissions.map(p => `${p.resource}-${p.action}`)
    const uniqueKeys = new Set(permissionKeys)
    if (permissionKeys.length !== uniqueKeys.size) {
      errors.push('Role contains duplicate permissions')
    }

    // Validate permission hierarchy (higher hierarchy roles shouldn't have more restrictive permissions)
    const adminRole = this.getRoleByName(AirlineRoleName.ADMIN)
    if (adminRole && role.hierarchy > adminRole.hierarchy) {
      errors.push('Role hierarchy cannot exceed admin level')
    }

    // Validate delegation settings
    if (role.canDelegate && role.maxDelegationLevel <= 0) {
      errors.push('Roles with delegation capability must have maxDelegationLevel > 0')
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  // Role hierarchy and delegation methods
  public canRoleDelegateTo(fromRole: AirlineRole, toRole: AirlineRole): boolean {
    if (!fromRole.canDelegate) return false
    
    const maxTargetHierarchy = fromRole.hierarchy + fromRole.maxDelegationLevel
    return toRole.hierarchy <= maxTargetHierarchy
  }

  public getRolesByHierarchy(): AirlineRole[] {
    return Array.from(this.roles.values()).sort((a, b) => b.hierarchy - a.hierarchy)
  }

  public getSubordinateRoles(role: AirlineRole): AirlineRole[] {
    return Array.from(this.roles.values()).filter(r => r.hierarchy < role.hierarchy)
  }

  // Bulk operations
  public bulkAssignRole(
    userIds: string[], 
    roleId: string, 
    assignedBy: string,
    options?: {
      expiresAt?: Date
      scope?: RoleAssignment['scope']
      reason?: string
    }
  ): RoleAssignment[] {
    const assignments: RoleAssignment[] = []

    userIds.forEach(userId => {
      const assignment = this.assignRole({
        userId,
        roleId,
        assignedBy,
        assignedAt: new Date(),
        expiresAt: options?.expiresAt,
        scope: options?.scope,
        reason: options?.reason,
        active: true
      })
      assignments.push(assignment)
    })

    return assignments
  }

  public bulkRevokeRole(userIds: string[], roleId: string): { success: string[]; failed: string[] } {
    const success: string[] = []
    const failed: string[] = []

    userIds.forEach(userId => {
      const userAssignments = this.assignments.get(userId) || []
      const assignment = userAssignments.find(a => a.roleId === roleId && a.active)
      
      if (assignment && this.revokeRole(assignment.id, userId)) {
        success.push(userId)
      } else {
        failed.push(userId)
      }
    })

    return { success, failed }
  }

  // Audit and reporting methods
  public getAssignmentHistory(userId: string): RoleAssignment[] {
    return this.assignments.get(userId) || []
  }

  public getRoleUsageStats(): { roleId: string; roleName: string; assignmentCount: number }[] {
    const stats = new Map<string, number>()
    
    this.assignments.forEach(assignments => {
      assignments.forEach(assignment => {
        if (assignment.active) {
          const count = stats.get(assignment.roleId) || 0
          stats.set(assignment.roleId, count + 1)
        }
      })
    })

    return Array.from(this.roles.values()).map(role => ({
      roleId: role.id,
      roleName: role.displayName,
      assignmentCount: stats.get(role.id) || 0
    }))
  }

  public getExpiringAssignments(daysAhead: number = 7): RoleAssignment[] {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() + daysAhead)

    const expiringAssignments: RoleAssignment[] = []
    
    this.assignments.forEach(assignments => {
      assignments.forEach(assignment => {
        if (assignment.active && assignment.expiresAt && assignment.expiresAt <= cutoffDate) {
          expiringAssignments.push(assignment)
        }
      })
    })

    return expiringAssignments
  }
}

// Export singleton instance
export const roleManagementService = RoleManagementService.getInstance()