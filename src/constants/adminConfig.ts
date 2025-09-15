/**
 * Admin system configuration constants
 */

export const ADMIN_CONFIG = {
  // Permission cache settings
  PERMISSION_CACHE_TTL: 5 * 60 * 1000, // 5 minutes
  
  // Connection monitoring
  CONNECTION_CHECK_INTERVAL: 30000, // 30 seconds
  CONNECTION_TIMEOUT: 5000, // 5 seconds
  
  // Session settings
  MAX_FAILED_LOGIN_ATTEMPTS: 5,
  ACCOUNT_LOCKOUT_DURATION: 30 * 60 * 1000, // 30 minutes
  SESSION_TIMEOUT: 8 * 60 * 60 * 1000, // 8 hours
  
  // MFA settings
  TOTP_SECRET_LENGTH: 32,
  BACKUP_CODES_COUNT: 10,
  MFA_CODE_LENGTH: 6,
  
  // Bulk operations
  MAX_BULK_OPERATION_SIZE: 1000,
  BULK_OPERATION_BATCH_SIZE: 100,
  
  // UI settings
  DEFAULT_PAGE_SIZE: 25,
  MAX_PAGE_SIZE: 100,
  DEBOUNCE_DELAY: 300,
  
  // Security
  PASSWORD_MIN_LENGTH: 12,
  PASSWORD_COMPLEXITY_REQUIREMENTS: {
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true
  }
} as const

export const ROLE_HIERARCHY = {
  [AirlineRoleName.ADMIN]: 10,
  [AirlineRoleName.OPERATIONS_MANAGER]: 8,
  [AirlineRoleName.EMERGENCY_COORDINATOR]: 7,
  [AirlineRoleName.DISPATCHER]: 6,
  [AirlineRoleName.STATION_MANAGER]: 5,
  [AirlineRoleName.CREW_SCHEDULER]: 4,
  [AirlineRoleName.SAFETY_OFFICER]: 4,
  [AirlineRoleName.MAINTENANCE_COORDINATOR]: 4,
  [AirlineRoleName.GROUND_OPERATIONS]: 3,
  [AirlineRoleName.VIEWER]: 1
} as const

export const ACCESS_LEVEL_HIERARCHY = {
  [AccessLevel.GLOBAL]: 4,
  [AccessLevel.REGIONAL]: 3,
  [AccessLevel.STATION]: 2,
  [AccessLevel.DEPARTMENT]: 1
} as const

// Import required types
import { AirlineRoleName, AccessLevel } from '@/types/admin'