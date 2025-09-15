import { renderHook } from '@testing-library/react'
import { usePermissions, PermissionUtils, ROLE_PERMISSIONS } from '../usePermissions'
import { 
  EnhancedUser, 
  AirlineRole, 
  AirlineRoleName, 
  AccessLevel, 
  ResourceType, 
  ActionType,
  PermissionScope 
} from '@/types/admin'

// Mock user data
const createMockUser = (overrides?: Partial<EnhancedUser>): EnhancedUser => ({
  id: 'user-1',
  personalInfo: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@emirates.com',
    employeeId: 'EK001'
  },
  authentication: {
    mfaEnabled: true,
    mfaMethods: [],
    lastLogin: new Date(),
    passwordLastChanged: new Date(),
    failedLoginAttempts: 0,
    accountLocked: false,
    passwordHash: 'hash'
  },
  authorization: {
    primaryRole: {
      id: 'role-ops-manager',
      name: AirlineRoleName.OPERATIONS_MANAGER,
      displayName: 'Operations Manager',
      description: 'Manages operations',
      permissions: ROLE_PERMISSIONS.OPERATIONS_MANAGER,
      accessLevel: AccessLevel.REGIONAL,
      restrictions: [],
      hierarchy: 8,
      canDelegate: true,
      maxDelegationLevel: 3
    },
    additionalRoles: [],
    permissions: [],
    accessScope: {
      level: AccessLevel.REGIONAL,
      regions: ['Middle East', 'Europe'],
      stations: [],
      departments: []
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
  status: 'active' as any,
  ...overrides
})

const createMockRole = (
  name: AirlineRoleName, 
  accessLevel: AccessLevel, 
  permissions: any[] = []
): AirlineRole => ({
  id: `role-${name}`,
  name,
  displayName: name.replace('_', ' ').toUpperCase(),
  description: `${name} role`,
  permissions,
  accessLevel,
  restrictions: [],
  hierarchy: 5,
  canDelegate: false,
  maxDelegationLevel: 0
})

describe('usePermissions', () => {
  describe('hasPermission', () => {
    it('returns true for permissions in primary role', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))

      const hasFlightRead = result.current.hasPermission({
        resource: ResourceType.FLIGHTS,
        action: ActionType.READ
      })

      expect(hasFlightRead).toBe(true)
    })

    it('returns false for permissions not in any role', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))

      const hasUserDelete = result.current.hasPermission({
        resource: ResourceType.USERS,
        action: ActionType.DELETE
      })

      expect(hasUserDelete).toBe(false)
    })

    it('returns true for permissions in additional roles', () => {
      const additionalRole = createMockRole(
        AirlineRoleName.SAFETY_OFFICER,
        AccessLevel.GLOBAL,
        [PermissionUtils.createPermission(ResourceType.COMPLIANCE, ActionType.READ)]
      )

      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          additionalRoles: [additionalRole]
        }
      })

      const { result } = renderHook(() => usePermissions(user))

      const hasComplianceRead = result.current.hasPermission({
        resource: ResourceType.COMPLIANCE,
        action: ActionType.READ
      })

      expect(hasComplianceRead).toBe(true)
    })

    it('returns true for direct permissions', () => {
      const directPermission = PermissionUtils.createPermission(
        ResourceType.EMERGENCY_CONSOLE,
        ActionType.EXECUTE
      )

      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          permissions: [directPermission]
        }
      })

      const { result } = renderHook(() => usePermissions(user))

      const hasEmergencyExecute = result.current.hasPermission({
        resource: ResourceType.EMERGENCY_CONSOLE,
        action: ActionType.EXECUTE
      })

      expect(hasEmergencyExecute).toBe(true)
    })

    it('handles scope restrictions correctly', () => {
      const scopedPermission = PermissionUtils.createPermission(
        ResourceType.CREW,
        ActionType.UPDATE,
        { type: 'regional', value: 'Asia' }
      )

      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          permissions: [scopedPermission]
        }
      })

      const { result } = renderHook(() => usePermissions(user))

      // Should fail because user's scope doesn't include Asia
      const hasCrewUpdateAsia = result.current.hasPermission({
        resource: ResourceType.CREW,
        action: ActionType.UPDATE,
        context: { region: 'Asia' }
      })

      expect(hasCrewUpdateAsia).toBe(false)

      // Should succeed for Middle East (in user's scope)
      const hasCrewUpdateME = result.current.hasPermission({
        resource: ResourceType.CREW,
        action: ActionType.UPDATE,
        context: { region: 'Middle East' }
      })

      expect(hasCrewUpdateME).toBe(true)
    })

    it('handles time restrictions correctly', () => {
      const timeRestrictedPermission = PermissionUtils.createPermission(
        ResourceType.SYSTEM_HEALTH,
        ActionType.UPDATE
      )
      timeRestrictedPermission.timeRestrictions = [{
        startTime: '09:00',
        endTime: '17:00',
        daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
        timezone: 'UTC'
      }]

      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          permissions: [timeRestrictedPermission]
        }
      })

      const { result } = renderHook(() => usePermissions(user))

      // Mock current time to be within business hours on a weekday
      const originalDate = Date
      const mockDate = new Date('2023-06-12T10:00:00Z') // Monday 10 AM UTC
      global.Date = jest.fn(() => mockDate) as any
      global.Date.now = jest.fn(() => mockDate.getTime())

      const hasSystemUpdate = result.current.hasPermission({
        resource: ResourceType.SYSTEM_HEALTH,
        action: ActionType.UPDATE
      })

      expect(hasSystemUpdate).toBe(true)

      // Restore original Date
      global.Date = originalDate
    })
  })

  describe('hasAnyPermission', () => {
    it('returns true if user has any of the specified permissions', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))

      const hasAnyPermission = result.current.hasAnyPermission([
        { resource: ResourceType.FLIGHTS, action: ActionType.READ },
        { resource: ResourceType.USERS, action: ActionType.DELETE }
      ])

      expect(hasAnyPermission).toBe(true) // Has flight read permission
    })

    it('returns false if user has none of the specified permissions', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))

      const hasAnyPermission = result.current.hasAnyPermission([
        { resource: ResourceType.USERS, action: ActionType.DELETE },
        { resource: ResourceType.SYSTEM_HEALTH, action: ActionType.UPDATE }
      ])

      expect(hasAnyPermission).toBe(false)
    })
  })

  describe('hasAllPermissions', () => {
    it('returns true if user has all specified permissions', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))

      const hasAllPermissions = result.current.hasAllPermissions([
        { resource: ResourceType.FLIGHTS, action: ActionType.READ },
        { resource: ResourceType.CREW, action: ActionType.READ }
      ])

      expect(hasAllPermissions).toBe(true)
    })

    it('returns false if user is missing any specified permission', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))

      const hasAllPermissions = result.current.hasAllPermissions([
        { resource: ResourceType.FLIGHTS, action: ActionType.READ },
        { resource: ResourceType.USERS, action: ActionType.DELETE }
      ])

      expect(hasAllPermissions).toBe(false) // Missing user delete permission
    })
  })

  describe('getUserAccessLevel', () => {
    it('returns the highest access level from all roles', () => {
      const globalRole = createMockRole(AirlineRoleName.ADMIN, AccessLevel.GLOBAL)
      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          additionalRoles: [globalRole]
        }
      })

      const { result } = renderHook(() => usePermissions(user))
      const accessLevel = result.current.getUserAccessLevel()

      expect(accessLevel).toBe(AccessLevel.GLOBAL)
    })

    it('returns primary role access level when no additional roles', () => {
      const user = createMockUser()
      const { result } = renderHook(() => usePermissions(user))
      const accessLevel = result.current.getUserAccessLevel()

      expect(accessLevel).toBe(AccessLevel.REGIONAL)
    })
  })

  describe('canDelegate', () => {
    it('returns true when user can delegate to lower hierarchy role', () => {
      const user = createMockUser() // Operations Manager with delegation capability
      const targetRole = createMockRole(AirlineRoleName.STATION_MANAGER, AccessLevel.STATION)
      targetRole.hierarchy = 6 // Lower than Operations Manager (8)

      const { result } = renderHook(() => usePermissions(user))
      const canDelegate = result.current.canDelegate(targetRole)

      expect(canDelegate).toBe(true)
    })

    it('returns false when user cannot delegate', () => {
      const nonDelegatingRole = createMockRole(AirlineRoleName.VIEWER, AccessLevel.DEPARTMENT)
      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          primaryRole: nonDelegatingRole
        }
      })

      const targetRole = createMockRole(AirlineRoleName.STATION_MANAGER, AccessLevel.STATION)

      const { result } = renderHook(() => usePermissions(user))
      const canDelegate = result.current.canDelegate(targetRole)

      expect(canDelegate).toBe(false)
    })

    it('returns false when target role hierarchy is too high', () => {
      const user = createMockUser() // Operations Manager (hierarchy 8, max delegation 3)
      const targetRole = createMockRole(AirlineRoleName.ADMIN, AccessLevel.GLOBAL)
      targetRole.hierarchy = 15 // Higher than 8 + 3 = 11

      const { result } = renderHook(() => usePermissions(user))
      const canDelegate = result.current.canDelegate(targetRole)

      expect(canDelegate).toBe(false)
    })
  })

  describe('isWithinScope', () => {
    it('returns true for global scope when user has global access', () => {
      const globalRole = createMockRole(AirlineRoleName.ADMIN, AccessLevel.GLOBAL)
      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          primaryRole: globalRole,
          accessScope: { level: AccessLevel.GLOBAL }
        }
      })

      const { result } = renderHook(() => usePermissions(user))
      const isWithinScope = result.current.isWithinScope({ type: 'global' })

      expect(isWithinScope).toBe(true)
    })

    it('returns true for regional scope when user has access to that region', () => {
      const user = createMockUser() // Has access to Middle East and Europe

      const { result } = renderHook(() => usePermissions(user))
      const isWithinScope = result.current.isWithinScope({ 
        type: 'regional', 
        value: 'Middle East' 
      })

      expect(isWithinScope).toBe(true)
    })

    it('returns false for regional scope when user lacks access to that region', () => {
      const user = createMockUser() // Has access to Middle East and Europe

      const { result } = renderHook(() => usePermissions(user))
      const isWithinScope = result.current.isWithinScope({ 
        type: 'regional', 
        value: 'Asia' 
      })

      expect(isWithinScope).toBe(false)
    })

    it('returns true for self scope when context matches user ID', () => {
      const user = createMockUser()

      const { result } = renderHook(() => usePermissions(user))
      const isWithinScope = result.current.isWithinScope(
        { type: 'self' },
        { userId: 'user-1' }
      )

      expect(isWithinScope).toBe(true)
    })
  })

  describe('temporary access', () => {
    it('includes permissions from active temporary access', () => {
      const tempRole = createMockRole(
        AirlineRoleName.EMERGENCY_COORDINATOR,
        AccessLevel.GLOBAL,
        [PermissionUtils.createPermission(ResourceType.EMERGENCY_CONSOLE, ActionType.EXECUTE)]
      )

      const futureDate = new Date()
      futureDate.setHours(futureDate.getHours() + 1)

      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          additionalRoles: [tempRole],
          temporaryAccess: [{
            id: 'temp-1',
            roleId: tempRole.id,
            grantedBy: 'admin-1',
            grantedAt: new Date(),
            expiresAt: futureDate,
            reason: 'Emergency response',
            active: true
          }]
        }
      })

      const { result } = renderHook(() => usePermissions(user))

      const hasEmergencyAccess = result.current.hasPermission({
        resource: ResourceType.EMERGENCY_CONSOLE,
        action: ActionType.EXECUTE
      })

      expect(hasEmergencyAccess).toBe(true)
    })

    it('excludes permissions from expired temporary access', () => {
      const tempRole = createMockRole(
        AirlineRoleName.EMERGENCY_COORDINATOR,
        AccessLevel.GLOBAL,
        [PermissionUtils.createPermission(ResourceType.EMERGENCY_CONSOLE, ActionType.EXECUTE)]
      )

      const pastDate = new Date()
      pastDate.setHours(pastDate.getHours() - 1)

      const user = createMockUser({
        authorization: {
          ...createMockUser().authorization,
          additionalRoles: [tempRole],
          temporaryAccess: [{
            id: 'temp-1',
            roleId: tempRole.id,
            grantedBy: 'admin-1',
            grantedAt: new Date(),
            expiresAt: pastDate, // Expired
            reason: 'Emergency response',
            active: true
          }]
        }
      })

      const { result } = renderHook(() => usePermissions(user))

      const hasEmergencyAccess = result.current.hasPermission({
        resource: ResourceType.EMERGENCY_CONSOLE,
        action: ActionType.EXECUTE
      })

      expect(hasEmergencyAccess).toBe(false)
    })
  })
})

describe('PermissionUtils', () => {
  describe('createPermission', () => {
    it('creates a permission with correct properties', () => {
      const permission = PermissionUtils.createPermission(
        ResourceType.USERS,
        ActionType.READ,
        { type: 'global' }
      )

      expect(permission).toMatchObject({
        resource: ResourceType.USERS,
        action: ActionType.READ,
        scope: { type: 'global' }
      })
      expect(permission.id).toBeDefined()
    })
  })

  describe('arePermissionsEqual', () => {
    it('returns true for identical permissions', () => {
      const perm1 = PermissionUtils.createPermission(ResourceType.USERS, ActionType.READ)
      const perm2 = PermissionUtils.createPermission(ResourceType.USERS, ActionType.READ)

      const areEqual = PermissionUtils.arePermissionsEqual(perm1, perm2)
      expect(areEqual).toBe(true)
    })

    it('returns false for different permissions', () => {
      const perm1 = PermissionUtils.createPermission(ResourceType.USERS, ActionType.READ)
      const perm2 = PermissionUtils.createPermission(ResourceType.USERS, ActionType.WRITE)

      const areEqual = PermissionUtils.arePermissionsEqual(perm1, perm2)
      expect(areEqual).toBe(false)
    })
  })

  describe('getAdminPermissions', () => {
    it('returns permissions for all resources and actions', () => {
      const adminPermissions = PermissionUtils.getAdminPermissions()

      const resourceCount = Object.keys(ResourceType).length
      const actionCount = Object.keys(ActionType).length
      const expectedCount = resourceCount * actionCount

      expect(adminPermissions).toHaveLength(expectedCount)
    })
  })

  describe('getViewerPermissions', () => {
    it('returns read-only permissions for all resources', () => {
      const viewerPermissions = PermissionUtils.getViewerPermissions()

      const resourceCount = Object.keys(ResourceType).length
      expect(viewerPermissions).toHaveLength(resourceCount)

      viewerPermissions.forEach(permission => {
        expect(permission.action).toBe(ActionType.READ)
      })
    })
  })
})