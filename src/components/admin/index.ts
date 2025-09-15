// Role-Based Access Control Components
export { RoleManagement } from './RoleManagement'
export { RoleAssignment } from './RoleAssignment'

// Multi-Factor Authentication Components
export { MFASetup } from './MFASetup'
export { MFAVerification } from './MFAVerification'
export { MFARecovery } from './MFARecovery'

// User Activity Monitoring Components
export { UserActivityDashboard } from './UserActivityDashboard'

// Bulk User Management Components
export { BulkUserManagement } from './BulkUserManagement'

// Permission Guard Components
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
} from './PermissionGuard'

// Connection Status Component
export { ConnectionStatus } from './ConnectionStatus'