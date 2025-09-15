import { EnhancedUser, Permission, PermissionScope, AccessLevel } from '@/types/admin'
import { PermissionCheckOptions } from '@/hooks/usePermissions'

export class PermissionCalculationService {
  /**
   * Calculate effective permissions from all user roles and direct permissions
   */
  static calculateEffectivePermissions(user: EnhancedUser): Permission[] {
    const allPermissions: Permission[] = []
    
    try {
      // Add permissions from primary role
      if (user.authorization.primaryRole?.permissions) {
        allPermissions.push(...user.authorization.primaryRole.permissions)
      }
      
      // Add permissions from additional roles
      if (user.authorization.additionalRoles) {
        user.authorization.additionalRoles.forEach(role => {
          if (role.permissions) {
            allPermissions.push(...role.permissions)
          }
        })
      }
      
      // Add direct permissions
      if (user.authorization.permissions) {
        allPermissions.push(...user.authorization.permissions)
      }
      
      // Add permissions from active temporary access
      const now = new Date()
      if (user.authorization.temporaryAccess) {
        user.authorization.temporaryAccess
          .filter(temp => temp.active && temp.expiresAt > now)
          .forEach(temp => {
            const tempRole = user.authorization.additionalRoles?.find(r => r.id === temp.roleId)
            if (tempRole?.permissions) {
              allPermissions.push(...tempRole.permissions)
            }
          })
      }
      
      // Remove duplicates based on resource + action + scope combination
      return this.deduplicatePermissions(allPermissions)
    } catch (error) {
      console.error('Error calculating effective permissions:', error, { userId: user.id })
      return []
    }
  }

  /**
   * Check if user has a specific permission
   */
  static hasPermission(
    permissions: Permission[], 
    user: EnhancedUser, 
    options: PermissionCheckOptions
  ): boolean {
    try {
      // Find matching permission
      const matchingPermission = permissions.find(permission => 
        permission.resource === options.resource && 
        permission.action === options.action
      )
      
      if (!matchingPermission) return false
      
      // Check scope restrictions
      if (matchingPermission.scope && !this.isWithinScope(user, matchingPermission.scope, options.context)) {
        return false
      }
      
      // Check time restrictions
      if (matchingPermission.timeRestrictions && !this.isWithinTimeRestriction(matchingPermission.timeRestrictions)) {
        return false
      }
      
      // Check permission conditions
      if (matchingPermission.conditions && !this.checkConditions(matchingPermission.conditions, options.context)) {
        return false
      }
      
      return true
    } catch (error) {
      console.error('Error checking permission:', error, { options, userId: user.id })
      return false
    }
  }

  /**
   * Remove duplicate permissions based on resource + action + scope
   */
  private static deduplicatePermissions(permissions: Permission[]): Permission[] {
    const seen = new Set<string>()
    return permissions.filter(permission => {
      const key = this.createPermissionKey(permission)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  /**
   * Create a unique key for a permission
   */
  private static createPermissionKey(permission: Permission): string {
    const scopeKey = permission.scope 
      ? `${permission.scope.type}:${permission.scope.value || ''}`
      : 'no-scope'
    return `${permission.resource}:${permission.action}:${scopeKey}`
  }

  /**
   * Check if user is within the required scope
   */
  private static isWithinScope(
    user: EnhancedUser, 
    scope: PermissionScope, 
    context?: Record<string, any>
  ): boolean {
    if (!scope) return true // No scope restriction means allowed
    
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
  }

  /**
   * Check if current time is within allowed time restrictions
   */
  private static isWithinTimeRestriction(timeRestrictions: Permission['timeRestrictions']): boolean {
    if (!timeRestrictions || timeRestrictions.length === 0) return true
    
    const now = new Date()
    const currentTime = now.toTimeString().slice(0, 5) // HH:MM format
    const currentDay = now.getDay()
    
    return timeRestrictions.some(restriction => {
      const withinDays = restriction.daysOfWeek.includes(currentDay)
      const withinTime = currentTime >= restriction.startTime && currentTime <= restriction.endTime
      return withinDays && withinTime
    })
  }

  /**
   * Check if permission conditions are met
   */
  private static checkConditions(
    conditions: Permission['conditions'], 
    context?: Record<string, any>
  ): boolean {
    if (!conditions || conditions.length === 0) return true
    if (!context) return false
    
    return conditions.every(condition => {
      const contextValue = context[condition.field]
      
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
}