import React, { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Wifi, WifiOff, AlertCircle, CheckCircle } from 'lucide-react'

interface ConnectionStatusProps {
  className?: string
  showDetails?: boolean
}

interface ConnectionState {
  isOnline: boolean
  latency: number | null
  lastChecked: Date
  supabaseStatus: 'connected' | 'disconnected' | 'error'
  apiStatus: 'healthy' | 'degraded' | 'down'
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ 
  className = '', 
  showDetails = false 
}) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    isOnline: navigator.onLine,
    latency: null,
    lastChecked: new Date(),
    supabaseStatus: 'connected',
    apiStatus: 'healthy'
  })

  useEffect(() => {
    const checkConnection = async () => {
      const startTime = Date.now()
      
      try {
        // Check basic connectivity
        const response = await fetch('/api/health', { 
          method: 'HEAD',
          cache: 'no-cache'
        })
        
        const latency = Date.now() - startTime
        const isHealthy = response.ok
        
        setConnectionState(prev => ({
          ...prev,
          isOnline: navigator.onLine,
          latency,
          lastChecked: new Date(),
          apiStatus: isHealthy ? 'healthy' : 'degraded'
        }))
      } catch (error) {
        setConnectionState(prev => ({
          ...prev,
          isOnline: false,
          latency: null,
          lastChecked: new Date(),
          apiStatus: 'down'
        }))
      }
    }

    // Initial check
    checkConnection()

    // Set up periodic checks
    const interval = setInterval(checkConnection, 30000) // Check every 30 seconds

    // Listen for online/offline events
    const handleOnline = () => checkConnection()
    const handleOffline = () => setConnectionState(prev => ({ 
      ...prev, 
      isOnline: false,
      apiStatus: 'down'
    }))

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      clearInterval(interval)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const getStatusColor = () => {
    if (!connectionState.isOnline || connectionState.apiStatus === 'down') {
      return 'bg-red-100 text-red-800'
    }
    if (connectionState.apiStatus === 'degraded') {
      return 'bg-yellow-100 text-yellow-800'
    }
    return 'bg-green-100 text-green-800'
  }

  const getStatusIcon = () => {
    if (!connectionState.isOnline || connectionState.apiStatus === 'down') {
      return <WifiOff className="w-4 h-4" />
    }
    if (connectionState.apiStatus === 'degraded') {
      return <AlertCircle className="w-4 h-4" />
    }
    return <CheckCircle className="w-4 h-4" />
  }

  const getStatusText = () => {
    if (!connectionState.isOnline) return 'Offline'
    if (connectionState.apiStatus === 'down') return 'Disconnected'
    if (connectionState.apiStatus === 'degraded') return 'Degraded'
    return 'Connected'
  }

  if (!showDetails) {
    return (
      <Badge className={`${getStatusColor()} ${className}`}>
        <span className="flex items-center gap-1">
          {getStatusIcon()}
          {getStatusText()}
        </span>
      </Badge>
    )
  }

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">Connection Status</h3>
        <Badge className={getStatusColor()}>
          <span className="flex items-center gap-1">
            {getStatusIcon()}
            {getStatusText()}
          </span>
        </Badge>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Network:</span>
          <span className={connectionState.isOnline ? 'text-green-600' : 'text-red-600'}>
            {connectionState.isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
        
        {connectionState.latency && (
          <div className="flex justify-between">
            <span className="text-gray-600">Latency:</span>
            <span className={connectionState.latency < 100 ? 'text-green-600' : 
                           connectionState.latency < 300 ? 'text-yellow-600' : 'text-red-600'}>
              {connectionState.latency}ms
            </span>
          </div>
        )}
        
        <div className="flex justify-between">
          <span className="text-gray-600">API Status:</span>
          <span className={connectionState.apiStatus === 'healthy' ? 'text-green-600' : 
                           connectionState.apiStatus === 'degraded' ? 'text-yellow-600' : 'text-red-600'}>
            {connectionState.apiStatus}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Last Checked:</span>
          <span className="text-gray-500">
            {connectionState.lastChecked.toLocaleTimeString()}
          </span>
        </div>
      </div>
    </Card>
  )
}