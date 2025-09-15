import React from 'react'
import { Lock } from 'lucide-react'
import { ResourceType, ActionType } from '@/types/admin'
import { PermissionCheckOptions } from '@/hooks/usePermissions'

interface UnauthorizedFallbackProps {
  message: string
  resource?: ResourceType
  action?: ActionType
  permissions?: PermissionCheckOptions[]
  roles?: string[]
  showDetails?: boolean
}

export const UnauthorizedFallback: React.FC<UnauthorizedFallbackProps> = ({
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