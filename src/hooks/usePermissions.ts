import { useMemo, useCallback } from 'react'
import { 
  EnhancedUser, 
  Permission, 
  ResourceType, 
  ActionType, 
  PermissionScope,
  AccessLevel,
  AirlineRole 
} from '@/types/admin'

export interface PermissionCheckOptions {
  resource: ResourceType
  action: ActionType
  resourceId?: string
  scope?: PermissionScope
  context?: Record<string, any>
}

export interface PermissionHookResult {
  hasPermission: (options: PermissionCheckOptions) => boolean
  hasAnyPermission: (permissions: PermissionCheckOptions[]) => boolean
  hasAllPermissions: (permissions: PermissionCheckOptions[]) => boolean
  canAccessResource: (resource: ResourceType, resourceId?: string) => boolean
  canPerformAction: (action: ActionType, resource: ResourceType) => boolean
  getEffectivePermissions: () => Permission[]
  getUserAccessLevel: () => AccessLevel
  canDelegate: (targetRole: AirlineRole) => boolean
  isWithinScope: (scope: PermissionScope, context?: Record<string, any>) => boolean
}

export const usePermissions = (user: EnhancedUser | null): PermissionHookResult => {
  // Calculate effective permissions from all roles
  const effectivePermissions = useMemo(() => {
    if (!user) return []
    
    const allPermissions: Permission[] = []
    
    // Add permissions from primary role
    allPermissions.push(...user.authorization.primaryRole.permissions)
    
    // Add permissions from additional roles
    user.authorization.additionalRoles.forEach(role => {
      allPermissions.push(...role.permissions)
    })
    
    // Add direct permissions
    allPermissions.push(...user.authorization.permissions)
    
    // Add permissions from temporary access
    const now = new Date()
    user.authorization.temporaryAccess
      .filter(temp => temp.active && temp.expiresAt > now)
      .forEach(temp => {
        // Find the role and add its permissions
        const tempRole = user.authorization.additionalRoles.find(r => r.id === temp.roleId)
        if (tempRole) {
          allPermissions.push(...tempRole.permissions)
        }
      })
    
    // Remove duplicates based on resource + action combination
    const uniquePermissions = allPermissions.filter((permission, index, self) => 
      index === self.findIndex(p => 
        p.resource === permission.resource && 
        p.action === permission.action &&
        JSON.stringify(p.scope) === JSON.stringify(permission.scope)
      )
    )
    
    return uniquePermissions
  }, [user])

  // Get user's highest access level
  const getUserAccessLevel = useCallback((): AccessLevel => {
    if (!user) return AccessLevel.DEPARTMENT
    
    const levels = [
      user.authorization.primaryRole.accessLevel,
      ...user.authorization.additionalRoles.map(role => role.accessLevel)
    ]
    
    // Return highest access level (Global > Regional > Station > Department)
    if (levels.includes(AccessLevel.GLOBAL)) return AccessLevel.GLOBAL
    if (levels.includes(AccessLevel.REGIONAL)) return AccessLevel.REGIONAL
    if (levels.includes(AccessLevel.STATION)) return AccessLevel.STATION
    return AccessLevel.DEPARTMENT
  }, [user])

  // Check if user is within a specific scope
  const isWithinScope = useCallback((scope: PermissionScope, context?: Record<string, any>): boolean => {
    if (!user || !scope) return true // No scope restriction means allowed
    
    const userScope = user.authorization.accessScope
    
    switch (scope.type) {
      case 'global':
        return userScope.level === AccessLevel.GLOBAL
      
      case 'regional':
        if (userScope.level === AccessLevel.GLOBAL) return true
        if (userScope.level !== AccessLevel.REGIONAL) return false
        return !scope.value || userScope.regions?.includes(scope.value) || false
      
      case 'station':
        if ([AccessLevel.GLOBAL, AccessLevel.REGIONAL].includes(userScope.level)) return true
        if (userScope.level !== AccessLevel.STATION) return false
        return !scope.value || userScope.stations?.includes(scope.value) || false
      
      case 'department':
        if ([AccessLevel.GLOBAL, AccessLevel.REGIONAL, AccessLevel.STATION].includes(userScope.level)) return true
        return !scope.value || userScope.departments?.includes(scope.value) || false
      
      case 'self':
        return context?.userId === user.id
      
      default:
        return true
    }
  }, [user])

  // Check if user has a specific permission
  const hasPermission = useCallback((options: PermissionCheckOptions): boolean => {
    if (!user) return false
    
    // Find matching permission
    const matchingPermission = effectivePermissions.find(permission => 
      permission.resource === options.resource && 
      permission.action === options.action
    )
    
    if (!matchingPermission) return false
    
    // Check scope restrictions
    if (matchingPermission.scope && !isWithinScope(matchingPermission.scope, options.context)) {
      return false
    }
    
    // Check time restrictions
    if (matchingPermission.timeRestrictions && matchingPermission.timeRestrictions.length > 0) {
      const now = new Date()
      const currentTime = now.toTimeString().slice(0, 5) // HH:MM format
      const currentDay = now.getDay()
      
      const isWithinTimeRestriction = matchingPermission.timeRestrictions.some(restriction => {
        const withinDays = restriction.daysOfWeek.includes(currentDay)
        const withinTime = currentTime >= restriction.startTime && currentTime <= restriction.endTime
        return withinDays && withinTime
      })
      
      if (!isWithinTimeRestriction) return false
    }
    
    // Check permission conditions
    if (matchingPermission.conditions && matchingPermission.conditions.length > 0) {
      return matchingPermission.conditions.every(condition => {
        const contextValue = options.context?.[condition.field]
        
        switch (condition.operator) {
          case 'eq': return contextValue === condition.value
          case 'ne': return contextValue !== condition.value
          case 'in': return Array.isArray(condition.value) && condition.value.includes(contextValue)
          case 'not_in': return Array.isArray(condition.value) && !condition.value.includes(contextValue)
          case 'gt': return contextValue > condition.value
          case 'lt': return contextValue < condition.value
          case 'contains': return String(contextValue).includes(String(condition.value))
          default: return true
        }
      })
    }
    
    return true
  }, [user, effectivePermissions, isWithinScope])

  // Check if user has any of the specified permissions
  const hasAnyPermission = useCallback((permissions: PermissionCheckOptions[]): boolean => {
    return permissions.some(permission => hasPermission(permission))
  }, [hasPermission])

  // Check if user has all of the specified permissions
  const hasAllPermissions = useCallback((permissions: PermissionCheckOptions[]): boolean => {
    return permissions.every(permission => hasPermission(permission))
  }, [hasPermission])

  // Check if user can access a specific resource
  const canAccessResource = useCallback((resource: ResourceType, resourceId?: string): boolean => {
    return hasPermission({ 
      resource, 
      action: ActionType.READ,
      resourceId,
      context: { resourceId }
    })
  }, [hasPermission])

  // Check if user can perform a specific action on a resource
  const canPerformAction = useCallback((action: ActionType, resource: ResourceType): boolean => {
    return hasPermission({ resource, action })
  }, [hasPermission])

  // Check if user can delegate permissions to a target role
  const canDelegate = useCallback((targetRole: AirlineRole): boolean => {
    if (!user) return false
    
    const userRole = user.authorization.primaryRole
    
    // User must have delegation capability
    if (!userRole.canDelegate) return false
    
    // Target role hierarchy must be lower than user's delegation level
    const maxDelegationHierarchy = userRole.hierarchy + userRole.maxDelegationLevel
    if (targetRole.hierarchy > maxDelegationHierarchy) return false
    
    // User's access level must be equal or higher than target role
    const accessLevelHierarchy = {
      [AccessLevel.DEPARTMENT]: 1,
      [AccessLevel.STATION]: 2,
      [AccessLevel.REGIONAL]: 3,
      [AccessLevel.GLOBAL]: 4
    }
    
    const userAccessLevel = accessLevelHierarchy[userRole.accessLevel]
    const targetAccessLevel = accessLevelHierarchy[targetRole.accessLevel]
    
    return userAccessLevel >= targetAccessLevel
  }, [user])

  const getEffectivePermissions = useCallback(() => effectivePermissions, [effectivePermissions])

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessResource,
    canPerformAction,
    getEffectivePermissions,
    getUserAccessLevel,
    canDelegate,
    isWithinScope
  }
}

// Permission utility functions
export const PermissionUtils = {
  // Create a permission object
  createPermission: (
    resource: ResourceType, 
    action: ActionType, 
    scope?: PermissionScope,
    conditions?: Permission['conditions']
  ): Permission => ({
    id: `${resource}_${action}_${Date.now()}`,
    resource,
    action,
    scope,
    conditions
  }),

  // Check if two permissions are equivalent
  arePermissionsEqual: (p1: Permission, p2: Permission): boolean => {
    return p1.resource === p2.resource && 
           p1.action === p2.action &&
           JSON.stringify(p1.scope) === JSON.stringify(p2.scope)
  },

  // Get all possible permissions for a resource
  getResourcePermissions: (resource: ResourceType): Permission[] => {
    return Object.values(ActionType).map(action => 
      PermissionUtils.createPermission(resource, action)
    )
  },

  // Get admin-level permissions (all resources, all actions)
  getAdminPermissions: (): Permission[] => {
    const permissions: Permission[] = []
    Object.values(ResourceType).forEach(resource => {
      Object.values(ActionType).forEach(action => {
        permissions.push(PermissionUtils.createPermission(resource, action, {
          type: 'global'
        }))
      })
    })
    return permissions
  },

  // Get viewer-level permissions (read-only access)
  getViewerPermissions: (): Permission[] => {
    return Object.values(ResourceType).map(resource => 
      PermissionUtils.createPermission(resource, ActionType.READ)
    )
  }
}

// Permission constants for common role configurations
export const ROLE_PERMISSIONS = {
  ADMIN: PermissionUtils.getAdminPermissions(),
  
  OPERATIONS_MANAGER: [
    ...PermissionUtils.getResourcePermissions(ResourceType.FLIGHTS),
    ...PermissionUtils.getResourcePermissions(ResourceType.CREW),
    ...PermissionUtils.getResourcePermissions(ResourceType.ALERTS),
    PermissionUtils.createPermission(ResourceType.REPORTS, ActionType.READ),
    PermissionUtils.createPermission(ResourceType.REPORTS, ActionType.CREATE),
    PermissionUtils.createPermission(ResourceType.SYSTEM_HEALTH, ActionType.READ)
  ],
  
  DISPATCHER: [
    ...PermissionUtils.getResourcePermissions(ResourceType.FLIGHTS),
    PermissionUtils.createPermission(ResourceType.CREW, ActionType.READ),
    PermissionUtils.createPermission(ResourceType.WEATHER, ActionType.READ),
    PermissionUtils.createPermission(ResourceType.AIRCRAFT, ActionType.READ),
    PermissionUtils.createPermission(ResourceType.ALERTS, ActionType.CREATE),
    PermissionUtils.createPermission(ResourceType.ALERTS, ActionType.UPDATE)
  ],
  
  STATION_MANAGER: [
    PermissionUtils.createPermission(ResourceType.FLIGHTS, ActionType.READ, { type: 'station' }),
    PermissionUtils.createPermission(ResourceType.CREW, ActionType.READ, { type: 'station' }),
    PermissionUtils.createPermission(ResourceType.CREW, ActionType.UPDATE, { type: 'station' }),
    PermissionUtils.createPermission(ResourceType.ALERTS, ActionType.READ, { type: 'station' }),
    PermissionUtils.createPermission(ResourceType.REPORTS, ActionType.READ, { type: 'station' })
  ],
  
  VIEWER: PermissionUtils.getViewerPermissions()
}