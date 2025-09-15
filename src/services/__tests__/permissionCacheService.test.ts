import { PermissionCacheService } from '../permissionCacheService'
import { ResourceType, ActionType } from '@/types/admin'

describe('PermissionCacheService', () => {
  let cacheService: PermissionCacheService

  beforeEach(() => {
    cacheService = new PermissionCacheService()
  })

  describe('get and set', () => {
    it('should store and retrieve cached values', () => {
      const key = 'test-key'
      const result = true

      cacheService.set(key, result)
      const retrieved = cacheService.get(key)

      expect(retrieved).toBe(result)
    })

    it('should return null for non-existent keys', () => {
      const result = cacheService.get('non-existent-key')
      expect(result).toBeNull()
    })

    it('should return null for expired entries', () => {
      const key = 'test-key'
      const result = true

      // Mock Date.now to simulate time passing
      const originalNow = Date.now
      Date.now = jest.fn(() => 1000)

      cacheService.set(key, result)

      // Simulate time passing beyond TTL (5 minutes = 300000ms)
      Date.now = jest.fn(() => 1000 + 300001)

      const retrieved = cacheService.get(key)
      expect(retrieved).toBeNull()

      // Restore original Date.now
      Date.now = originalNow
    })
  })

  describe('createCacheKey', () => {
    it('should create consistent cache keys', () => {
      const userId = 'user-123'
      const options = {
        resource: ResourceType.FLIGHTS,
        action: ActionType.READ,
        resourceId: 'flight-456'
      }

      const key1 = cacheService.createCacheKey(userId, options)
      const key2 = cacheService.createCacheKey(userId, options)

      expect(key1).toBe(key2)
      expect(key1).toBe('user-123|flights|read|flight-456|')
    })

    it('should create different keys for different options', () => {
      const userId = 'user-123'
      const options1 = {
        resource: ResourceType.FLIGHTS,
        action: ActionType.READ
      }
      const options2 = {
        resource: ResourceType.FLIGHTS,
        action: ActionType.UPDATE
      }

      const key1 = cacheService.createCacheKey(userId, options1)
      const key2 = cacheService.createCacheKey(userId, options2)

      expect(key1).not.toBe(key2)
    })

    it('should handle context in cache keys', () => {
      const userId = 'user-123'
      const options = {
        resource: ResourceType.FLIGHTS,
        action: ActionType.READ,
        context: {
          region: 'Middle East',
          station: 'DXB'
        }
      }

      const key = cacheService.createCacheKey(userId, options)
      expect(key).toContain('region:Middle East,station:DXB')
    })

    it('should sort context keys for consistency', () => {
      const userId = 'user-123'
      const options1 = {
        resource: ResourceType.FLIGHTS,
        action: ActionType.READ,
        context: { a: '1', b: '2' }
      }
      const options2 = {
        resource: ResourceType.FLIGHTS,
        action: ActionType.READ,
        context: { b: '2', a: '1' }
      }

      const key1 = cacheService.createCacheKey(userId, options1)
      const key2 = cacheService.createCacheKey(userId, options2)

      expect(key1).toBe(key2)
    })
  })

  describe('clear', () => {
    it('should clear all cached entries', () => {
      cacheService.set('key1', true)
      cacheService.set('key2', false)

      expect(cacheService.get('key1')).toBe(true)
      expect(cacheService.get('key2')).toBe(false)

      cacheService.clear()

      expect(cacheService.get('key1')).toBeNull()
      expect(cacheService.get('key2')).toBeNull()
    })
  })

  describe('cleanup', () => {
    it('should remove expired entries', () => {
      const originalNow = Date.now
      Date.now = jest.fn(() => 1000)

      cacheService.set('key1', true)
      cacheService.set('key2', false)

      // Simulate time passing beyond TTL for key1
      Date.now = jest.fn(() => 1000 + 300001)
      cacheService.set('key3', true) // This should still be valid

      cacheService.cleanup()

      expect(cacheService.get('key1')).toBeNull()
      expect(cacheService.get('key2')).toBeNull()
      expect(cacheService.get('key3')).toBe(true)

      // Restore original Date.now
      Date.now = originalNow
    })
  })

  describe('size limits', () => {
    it('should evict oldest entries when cache is full', () => {
      // Fill cache to max size (1000 entries)
      for (let i = 0; i < 1000; i++) {
        cacheService.set(`key-${i}`, true)
      }

      // Verify first entry exists
      expect(cacheService.get('key-0')).toBe(true)

      // Add one more entry to trigger eviction
      cacheService.set('key-1000', true)

      // First entry should be evicted
      expect(cacheService.get('key-0')).toBeNull()
      // New entry should exist
      expect(cacheService.get('key-1000')).toBe(true)
      // Second entry should still exist
      expect(cacheService.get('key-1')).toBe(true)
    })
  })
})