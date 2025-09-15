import React from 'react'
import { EnhancedUser } from '@/types/admin'
import { UnauthorizedFallback } from './UnauthorizedFallback'

export interface BasePermissionGuardProps {
  user: EnhancedUser | null
  children: React.ReactNode
  fallback?: React.ReactNode
  showFallback?: boolean
}

export const BasePermissionGuard: React.FC<BasePermissionGuardProps> = ({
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