import React from 'react'
import { usePermissions, PermissionCheckOptions } from '@/hooks/usePermissions'
import { EnhancedUser, ResourceType, ActionType } from '@/types/admin'
import { AlertTriangle, Lock } from 'lucide-react'

interface PermissionGuardProps {
  user: EnhancedUser | null
  children: React.ReactNode
  fallback?: React.ReactNode
  showFallback?: boolean
}

interface RequirePermissionProps extends PermissionGuardProps {
  resource: ResourceType
  action: ActionType
  resourceId?: string
  context?: Record<string, any>
}

interface RequireAnyPermissionProps extends PermissionGuardProps {
  permissions: PermissionCheckOptions[]
}

interface RequireAllPermissionsProps extends PermissionGuardProps {
  permissions: PermissionCheckOptions[]
}

interface RequireRoleProps extends PermissionGuardProps {
  roles: string[]
  requireAll?: boolean
}

// Base Permission Guard Component
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  user,
  children,
  fallback,
  showFallback = true
}) => {
  if (!user) {
    return showFallback ? (
      fallback || <UnauthorizedFallback message="Authentication required" />
    ) : null
  }

  return <>{children}</>
}

// Require specific permission
export const RequirePermission: React.FC<RequirePermissionProps> = ({
  user,
  resource,
  action,
  resourceId,
  context,
  children,
  fallback,
  showFallback = true
}) => {
  const { hasPermission } = usePermissions(user)

  const hasRequiredPermission = hasPermission({
    resource,
    action,
    resourceId,
    context
  })

  if (!hasRequiredPermission) {
    return showFallback ? (
      fallback || (
        <UnauthorizedFallback 
          message={`Permission required: ${action} on ${resource}`}
          resource={resource}
          action={action}
        />
      )
    ) : null
  }

  return <>{children}</>
}

// Require any of the specified permissions
export const RequireAnyPermission: React.FC<RequireAnyPermissionProps> = ({
  user,
  permissions,
  children,
  fallback,
  showFallback = true
}) => {
  const { hasAnyPermission } = usePermissions(user)

  const hasRequiredPermission = hasAnyPermission(permissions)

  if (!hasRequiredPermission) {
    return showFallback ? (
      fallback || (
        <UnauthorizedFallback 
          message="One of the required permissions is needed"
          permissions={permissions}
        />
      )
    ) : null
  }

  return <>{children}</>
}

// Require all of the specified permissions
export const RequireAllPermissions: React.FC<RequireAllPermissionsProps> = ({
  user,
  permissions,
  children,
  fallback,
  showFallback = true
}) => {
  const { hasAllPermissions } = usePermissions(user)

  const hasRequiredPermissions = hasAllPermissions(permissions)

  if (!hasRequiredPermissions) {
    return showFallback ? (
      fallback || (
        <UnauthorizedFallback 
          message="All specified permissions are required"
          permissions={permissions}
        />
      )
    ) : null
  }

  return <>{children}</>
}

// Require specific role(s)
export const RequireRole: React.FC<RequireRoleProps> = ({
  user,
  roles,
  requireAll = false,
  children,
  fallback,
  showFallback = true
}) => {
  if (!user) {
    return showFallback ? (
      fallback || <UnauthorizedFallback message="Authentication required" />
    ) : null
  }

  const userRoles = [
    user.authorization.primaryRole.name,
    ...user.authorization.additionalRoles.map(role => role.name)
  ]

  const hasRequiredRole = requireAll
    ? roles.every(role => userRoles.includes(role as any))
    : roles.some(role => userRoles.includes(role as any))

  if (!hasRequiredRole) {
    return showFallback ? (
      fallback || (
        <UnauthorizedFallback 
          message={`Role required: ${roles.join(requireAll ? ' and ' : ' or ')}`}
          roles={roles}
        />
      )
    ) : null
  }

  return <>{children}</>
}

// Admin-only guard (shorthand for admin role)
export const RequireAdmin: React.FC<PermissionGuardProps> = (props) => (
  <RequireRole {...props} roles={['admin']} />
)

// Operations staff guard (common operational roles)
export const RequireOperationsStaff: React.FC<PermissionGuardProps> = (props) => (
  <RequireRole 
    {...props} 
    roles={['admin', 'operations_manager', 'dispatcher', 'station_manager']} 
  />
)

// Emergency access guard (roles that can access emergency features)
export const RequireEmergencyAccess: React.FC<PermissionGuardProps> = (props) => (
  <RequireRole 
    {...props} 
    roles={['admin', 'operations_manager', 'emergency_coordinator', 'dispatcher']} 
  />
)

// Conditional rendering based on permissions
interface ConditionalRenderProps {
  user: EnhancedUser | null
  condition: (user: EnhancedUser) => boolean
  children: React.ReactNode
  fallback?: React.ReactNode
}

export const ConditionalRender: React.FC<ConditionalRenderProps> = ({
  user,
  condition,
  children,
  fallback
}) => {
  if (!user || !condition(user)) {
    return fallback ? <>{fallback}</> : null
  }

  return <>{children}</>
}

// Permission-aware button component
interface PermissionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  user: EnhancedUser | null
  resource: ResourceType
  action: ActionType
  resourceId?: string
  context?: Record<string, any>
  children: React.ReactNode
  disabledMessage?: string
}

export const PermissionButton: React.FC<PermissionButtonProps> = ({
  user,
  resource,
  action,
  resourceId,
  context,
  children,
  disabledMessage,
  className = '',
  ...buttonProps
}) => {
  const { hasPermission } = usePermissions(user)

  const canPerformAction = hasPermission({
    resource,
    action,
    resourceId,
    context
  })

  return (
    <button
      {...buttonProps}
      disabled={!canPerformAction || buttonProps.disabled}
      className={`${className} ${!canPerformAction ? 'opacity-50 cursor-not-allowed' : ''}`}
      title={!canPerformAction ? (disabledMessage || 'Insufficient permissions') : buttonProps.title}
    >
      {children}
    </button>
  )
}

// Permission-aware link component
interface PermissionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  user: EnhancedUser | null
  resource: ResourceType
  action: ActionType
  resourceId?: string
  context?: Record<string, any>
  children: React.ReactNode
}

export const PermissionLink: React.FC<PermissionLinkProps> = ({
  user,
  resource,
  action,
  resourceId,
  context,
  children,
  className = '',
  ...linkProps
}) => {
  const { hasPermission } = usePermissions(user)

  const canAccess = hasPermission({
    resource,
    action,
    resourceId,
    context
  })

  if (!canAccess) {
    return (
      <span className={`${className} opacity-50 cursor-not-allowed`}>
        {children}
      </span>
    )
  }

  return (
    <a {...linkProps} className={className}>
      {children}
    </a>
  )
}

// Unauthorized fallback component
interface UnauthorizedFallbackProps {
  message: string
  resource?: ResourceType
  action?: ActionType
  permissions?: PermissionCheckOptions[]
  roles?: string[]
  showDetails?: boolean
}

const UnauthorizedFallback: React.FC<UnauthorizedFallbackProps> = ({
  message,
  resource,
  action,
  permissions,
  roles,
  showDetails = false
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
      <Lock className="w-12 h-12 text-gray-400 mb-4" />
      <h3 className="text-lg font-semibold text-gray-700 mb-2">Access Restricted</h3>
      <p className="text-gray-600 mb-4">{message}</p>
      
      {showDetails && (
        <div className="text-sm text-gray-500 space-y-1">
          {resource && action && (
            <p>Required: {action} permission on {resource}</p>
          )}
          {roles && (
            <p>Required roles: {roles.join(', ')}</p>
          )}
          {permissions && (
            <div>
              <p>Required permissions:</p>
              <ul className="list-disc list-inside">
                {permissions.map((perm, index) => (
                  <li key={index}>
                    {perm.action} on {perm.resource}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-400">
        Contact your administrator if you believe you should have access to this feature.
      </div>
    </div>
  )
}

// Higher-order component for permission-based route protection
export function withPermissionGuard<P extends object>(
  Component: React.ComponentType<P>,
  permissionCheck: {
    resource: ResourceType
    action: ActionType
  } | {
    roles: string[]
    requireAll?: boolean
  } | {
    permissions: PermissionCheckOptions[]
    requireAll?: boolean
  }
) {
  return function PermissionGuardedComponent(props: P & { user: EnhancedUser | null }) {
    const { user, ...componentProps } = props

    if ('resource' in permissionCheck) {
      return (
        <RequirePermission
          user={user}
          resource={permissionCheck.resource}
          action={permissionCheck.action}
        >
          <Component {...(componentProps as P)} />
        </RequirePermission>
      )
    }

    if ('roles' in permissionCheck) {
      return (
        <RequireRole
          user={user}
          roles={permissionCheck.roles}
          requireAll={permissionCheck.requireAll}
        >
          <Component {...(componentProps as P)} />
        </RequireRole>
      )
    }

    if ('permissions' in permissionCheck) {
      const GuardComponent = permissionCheck.requireAll ? RequireAllPermissions : RequireAnyPermission
      return (
        <GuardComponent
          user={user}
          permissions={permissionCheck.permissions}
        >
          <Component {...(componentProps as P)} />
        </GuardComponent>
      )
    }

    return <Component {...(componentProps as P)} />
  }
}

// Hook for checking permissions in components
export const usePermissionCheck = (user: EnhancedUser | null) => {
  const permissions = usePermissions(user)

  return {
    ...permissions,
    // Convenience methods for common checks
    canManageUsers: () => permissions.hasPermission({
      resource: ResourceType.USERS,
      action: ActionType.UPDATE
    }),
    canCreateAlerts: () => permissions.hasPermission({
      resource: ResourceType.ALERTS,
      action: ActionType.CREATE
    }),
    canAccessEmergencyConsole: () => permissions.hasPermission({
      resource: ResourceType.EMERGENCY_CONSOLE,
      action: ActionType.READ
    }),
    canManageRoles: () => permissions.hasPermission({
      resource: ResourceType.USERS,
      action: ActionType.UPDATE
    }) && permissions.hasPermission({
      resource: ResourceType.USERS,
      action: ActionType.CREATE
    }),
    isAdmin: () => user?.authorization.primaryRole.name === 'admin',
    isOperationsStaff: () => {
      const operationalRoles = ['admin', 'operations_manager', 'dispatcher', 'station_manager']
      return user ? operationalRoles.includes(user.authorization.primaryRole.name) : false
    }
  }
}