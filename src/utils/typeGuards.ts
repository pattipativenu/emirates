import { EnhancedUser, AirlineRole, Permission } from '@/types/admin'

/**
 * Type guards for admin system types
 */

export const isValidUser = (user: any): user is EnhancedUser => {
  return (
    user &&
    typeof user === 'object' &&
    typeof user.id === 'string' &&
    user.personalInfo &&
    user.authentication &&
    user.authorization &&
    isValidAuthorizationInfo(user.authorization)
  )
}

export const isValidAuthorizationInfo = (auth: any): boolean => {
  return (
    auth &&
    typeof auth === 'object' &&
    isValidRole(auth.primaryRole) &&
    Array.isArray(auth.additionalRoles) &&
    auth.additionalRoles.every(isValidRole) &&
    Array.isArray(auth.permissions) &&
    auth.permissions.every(isValidPermission)
  )
}

export const isValidRole = (role: any): role is AirlineRole => {
  return (
    role &&
    typeof role === 'object' &&
    typeof role.id === 'string' &&
    typeof role.name === 'string' &&
    typeof role.displayName === 'string' &&
    Array.isArray(role.permissions) &&
    role.permissions.every(isValidPermission)
  )
}

export const isValidPermission = (permission: any): permission is Permission => {
  return (
    permission &&
    typeof permission === 'object' &&
    typeof permission.id === 'string' &&
    typeof permission.resource === 'string' &&
    typeof permission.action === 'string'
  )
}

/**
 * Safe property access helpers
 */
export const safeGetUserRoles = (user: EnhancedUser | null): string[] => {
  if (!isValidUser(user)) return []
  
  try {
    const roles = [user.authorization.primaryRole.name]
    
    if (user.authorization.additionalRoles) {
      roles.push(...user.authorization.additionalRoles.map(role => role.name))
    }
    
    return roles
  } catch (error) {
    console.warn('Error getting user roles:', error)
    return []
  }
}

export const safeGetUserPermissions = (user: EnhancedUser | null): Permission[] => {
  if (!isValidUser(user)) return []
  
  try {
    const permissions: Permission[] = []
    
    // Primary role permissions
    if (user.authorization.primaryRole?.permissions) {
      permissions.push(...user.authorization.primaryRole.permissions)
    }
    
    // Additional role permissions
    if (user.authorization.additionalRoles) {
      user.authorization.additionalRoles.forEach(role => {
        if (role.permissions) {
          permissions.push(...role.permissions)
        }
      })
    }
    
    // Direct permissions
    if (user.authorization.permissions) {
      permissions.push(...user.authorization.permissions)
    }
    
    return permissions.filter(isValidPermission)
  } catch (error) {
    console.warn('Error getting user permissions:', error)
    return []
  }
}