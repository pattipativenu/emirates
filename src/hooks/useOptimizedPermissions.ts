import { useMemo, useCallback, useRef, useEffect } from 'react'
import { EnhancedUser, Permission } from '@/types/admin'
import { safeGetUserPermissions, isValidUser } from '@/utils/typeGuards'
import { PermissionCheckOptions } from './usePermissions'
import { permissionCacheService } from '@/services/permissionCacheService'

export const useOptimizedPermissions = (user: EnhancedUser | null) => {
  const lastUserRef = useRef<EnhancedUser | null>(null)
  const permissionsRef = useRef<Permission[]>([])

  // Set up cache cleanup interval
  useEffect(() => {
    const cleanup = setInterval(() => {
      permissionCacheService.cleanup()
    }, 60000) // Every minute
    
    return () => clearInterval(cleanup)
  }, [])

  // Only recalculate permissions if user actually changed
  const effectivePermissions = useMemo(() => {
    if (!isValidUser(user)) return []
    
    // Check if user reference actually changed
    if (lastUserRef.current === user) {
      return permissionsRef.current
    }
    
    const permissions = safeGetUserPermissions(user)
    lastUserRef.current = user
    permissionsRef.current = permissions
    
    // Clear cache when user changes
    permissionCacheService.clear()
    
    return permissions
  }, [user])

  const hasPermission = useCallback((options: PermissionCheckOptions): boolean => {
    try {
      if (!isValidUser(user)) return false
      
      // Create cache key
      const cacheKey = permissionCacheService.createCacheKey(user.id, options)
      
      // Check cache first
      const cachedResult = permissionCacheService.get(cacheKey)
      if (cachedResult !== null) {
        return cachedResult
      }
      
      // Calculate permission
      const hasPermissionResult = calculatePermission(effectivePermissions, options)
      
      // Cache result
      permissionCacheService.set(cacheKey, hasPermissionResult)
      
      return hasPermissionResult
    } catch (error) {
      console.error('Error checking permission:', error, { 
        options, 
        userId: user?.id 
      })
      return false // Fail secure
    }
  }, [user, effectivePermissions])

  const hasAnyPermission = useCallback((permissions: PermissionCheckOptions[]): boolean => {
    return permissions.some(permission => hasPermission(permission))
  }, [hasPermission])

  const hasAllPermissions = useCallback((permissions: PermissionCheckOptions[]): boolean => {
    return permissions.every(permission => hasPermission(permission))
  }, [hasPermission])

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    effectivePermissions
  }
}

function calculatePermission(permissions: Permission[], options: PermissionCheckOptions): boolean {
  // This is a simplified version - the full logic is in PermissionCalculationService
  const matchingPermission = permissions.find(permission => 
    permission.resource === options.resource && 
    permission.action === options.action
  )
  
  return !!matchingPermission
}

// Utility to clear permission cache (useful for testing or user logout)
export const clearPermissionCache = () => {
  permissionCacheService.clear()
}