// Permission Guard Components - Organized exports
export { BasePermissionGuard } from './BasePermissionGuard'
export { UnauthorizedFallback } from './UnauthorizedFallback'

// Re-export main guards from the original file for backward compatibility
export {
  PermissionGuard,
  RequirePermission,
  RequireAnyPermission,
  RequireAllPermissions,
  RequireRole,
  RequireAdmin,
  RequireOperationsStaff,
  RequireEmergencyAccess,
  ConditionalRender,
  PermissionButton,
  PermissionLink,
  withPermissionGuard,
  usePermissionCheck
} from '../PermissionGuard'