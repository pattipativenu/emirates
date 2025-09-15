import { PermissionCheckOptions } from '@/hooks/usePermissions'

interface CachedPermission {
  result: boolean
  timestamp: number
}

export class PermissionCacheService {
  private cache = new Map<string, CachedPermission>()
  private readonly maxSize = 1000
  private readonly ttl = 5 * 60 * 1000 // 5 minutes

  get(key: string): boolean | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return entry.result
  }

  set(key: string, result: boolean): void {
    // Implement LRU eviction if cache is full
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      if (firstKey) {
        this.cache.delete(firstKey)
      }
    }
    
    this.cache.set(key, {
      result,
      timestamp: Date.now()
    })
  }

  clear(): void {
    this.cache.clear()
  }

  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > this.ttl) {
        this.cache.delete(key)
      }
    }
  }

  createCacheKey(userId: string, options: PermissionCheckOptions): string {
    const parts = [
      userId,
      options.resource,
      options.action,
      options.resourceId || '',
    ]
    
    if (options.context) {
      const contextParts = Object.keys(options.context)
        .sort()
        .map(key => `${key}:${options.context![key]}`)
        .join(',')
      parts.push(contextParts)
    }
    
    return parts.join('|')
  }
}

// Singleton instance
export const permissionCacheService = new PermissionCacheService()