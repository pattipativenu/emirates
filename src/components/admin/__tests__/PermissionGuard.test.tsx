import React from 'react'
import { render, screen } from '@testing-library/react'
import { PermissionGuard, RequirePermission } from '../PermissionGuard'
import { EnhancedUser, ResourceType, ActionType, AccessLevel, AirlineRoleName } from '@/types/admin'

// Mock user data for testing
const mockUser: EnhancedUser = {
  id: 'test-user-1',
  personalInfo: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@emirates.com',
    employeeId: 'EK001'
  },
  authentication: {
    mfaEnabled: false,
    mfaMethods: [],
    passwordLastChanged: new Date(),
    failedLoginAttempts: 0,
    accountLocked: false,
    passwordHash: 'hashed'
  },
  authorization: {
    primaryRole: {
      id: 'role-1',
      name: AirlineRoleName.OPERATIONS_MANAGER,
      displayName: 'Operations Manager',
      description: 'Manages flight operations',
      permissions: [
        {
          id: 'perm-1',
          resource: ResourceType.FLIGHTS,
          action: ActionType.READ
        },
        {
          id: 'perm-2',
          resource: ResourceType.FLIGHTS,
          action: ActionType.UPDATE
        }
      ],
      accessLevel: AccessLevel.REGIONAL,
      restrictions: [],
      hierarchy: 3,
      canDelegate: true,
      maxDelegationLevel: 2
    },
    additionalRoles: [],
    permissions: [],
    accessScope: {
      level: AccessLevel.REGIONAL,
      regions: ['ME']
    },
    temporaryAccess: [],
    effectivePermissions: []
  },
  activity: {
    sessionHistory: [],
    recentActions: [],
    loginLocations: [],
    lastActivity: new Date(),
    totalSessions: 0,
    averageSessionDuration: 0
  },
  compliance: {
    trainingCompletions: [],
    certifications: [],
    complianceStatus: 'compliant' as any,
    requiredTraining: []
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  status: 'active' as any
}

describe('PermissionGuard', () => {
  it('renders children when user is authenticated', () => {
    render(
      <PermissionGuard user={mockUser}>
        <div>Protected Content</div>
      </PermissionGuard>
    )
    
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('shows fallback when user is null', () => {
    render(
      <PermissionGuard user={null}>
        <div>Protected Content</div>
      </PermissionGuard>
    )
    
    expect(screen.getByText('Access Restricted')).toBeInTheDocument()
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('shows custom fallback when provided', () => {
    render(
      <PermissionGuard 
        user={null} 
        fallback={<div>Custom Fallback</div>}
      >
        <div>Protected Content</div>
      </PermissionGuard>
    )
    
    expect(screen.getByText('Custom Fallback')).toBeInTheDocument()
  })
})

describe('RequirePermission', () => {
  it('renders children when user has required permission', () => {
    render(
      <RequirePermission 
        user={mockUser}
        resource={ResourceType.FLIGHTS}
        action={ActionType.READ}
      >
        <div>Flight Data</div>
      </RequirePermission>
    )
    
    expect(screen.getByText('Flight Data')).toBeInTheDocument()
  })

  it('shows fallback when user lacks required permission', () => {
    render(
      <RequirePermission 
        user={mockUser}
        resource={ResourceType.USERS}
        action={ActionType.DELETE}
      >
        <div>Delete User Button</div>
      </RequirePermission>
    )
    
    expect(screen.getByText('Access Restricted')).toBeInTheDocument()
    expect(screen.queryByText('Delete User Button')).not.toBeInTheDocument()
  })
})