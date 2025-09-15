import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  EnhancedUser, 
  UserSession, 
  UserAction, 
  LoginLocation,
  SecurityEvent,
  SecuritySeverity 
} from '@/types/admin'
import { 
  Activity, 
  MapPin, 
  Clock, 
  Shield, 
  AlertTriangle,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Calendar,
  TrendingUp,
  Users
} from 'lucide-react'

interface UserActivityDashboardProps {
  user: EnhancedUser
  sessions: UserSession[]
  recentActions: UserAction[]
  loginLocations: LoginLocation[]
  securityEvents: SecurityEvent[]
  onRefresh: () => void
  onExportData: (type: 'sessions' | 'actions' | 'security') => void
}

interface ActivityFilter {
  timeRange: '1h' | '24h' | '7d' | '30d' | 'all'
  actionType: string
  riskLevel: 'all' | 'low' | 'medium' | 'high'
  deviceType: 'all' | 'desktop' | 'mobile' | 'tablet'
}

export const UserActivityDashboard: React.FC<UserActivityDashboardProps> = ({
  user,
  sessions,
  recentActions,
  loginLocations,
  securityEvents,
  onRefresh,
  onExportData
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'actions' | 'locations' | 'security'>('overview')
  const [filter, setFilter] = useState<ActivityFilter>({
    timeRange: '7d',
    actionType: 'all',
    riskLevel: 'all',
    deviceType: 'all'
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleRefresh = async () => {
    setIsLoading(true)
    await onRefresh()
    setIsLoading(false)
  }

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'desktop': return <Monitor className="w-4 h-4" />
      case 'mobile': return <Smartphone className="w-4 h-4" />
      case 'tablet': return <Tablet className="w-4 h-4" />
      default: return <Monitor className="w-4 h-4" />
    }
  }

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-orange-100 text-orange-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTimeRangeLabel = (range: string) => {
    const labels = {
      '1h': 'Last Hour',
      '24h': 'Last 24 Hours',
      '7d': 'Last 7 Days',
      '30d': 'Last 30 Days',
      'all': 'All Time'
    }
    return labels[range as keyof typeof labels] || range
  }

  const filteredSessions = sessions.filter(session => {
    if (filter.timeRange !== 'all') {
      const timeRanges = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      }
      const cutoff = Date.now() - timeRanges[filter.timeRange as keyof typeof timeRanges]
      if (session.startTime.getTime() < cutoff) return false
    }
    
    if (filter.deviceType !== 'all' && session.deviceInfo.type !== filter.deviceType) {
      return false
    }
    
    return true
  })

  const filteredActions = recentActions.filter(action => {
    if (filter.timeRange !== 'all') {
      const timeRanges = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      }
      const cutoff = Date.now() - timeRanges[filter.timeRange as keyof typeof timeRanges]
      if (action.timestamp.getTime() < cutoff) return false
    }
    
    if (filter.actionType !== 'all' && action.action !== filter.actionType) {
      return false
    }
    
    return true
  })

  const activityStats = {
    totalSessions: filteredSessions.length,
    activeSessions: filteredSessions.filter(s => s.active).length,
    totalActions: filteredActions.length,
    uniqueLocations: new Set(loginLocations.map(l => `${l.location.city}, ${l.location.country}`)).size,
    riskEvents: securityEvents.filter(e => e.severity === SecuritySeverity.HIGH || e.severity === SecuritySeverity.CRITICAL).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-900">User Activity Monitor</h3>
          <p className="text-gray-600">
            Activity tracking for {user.personalInfo.firstName} {user.personalInfo.lastName}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <select
            value={filter.timeRange}
            onChange={(e) => setFilter({ ...filter, timeRange: e.target.value as ActivityFilter['timeRange'] })}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Activity Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Sessions</p>
              <p className="text-xl font-bold">{activityStats.totalSessions}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Sessions</p>
              <p className="text-xl font-bold">{activityStats.activeSessions}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Actions</p>
              <p className="text-xl font-bold">{activityStats.totalActions}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Locations</p>
              <p className="text-xl font-bold">{activityStats.uniqueLocations}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Risk Events</p>
              <p className="text-xl font-bold">{activityStats.riskEvents}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: <Activity className="w-4 h-4" /> },
            { id: 'sessions', label: 'Sessions', icon: <Monitor className="w-4 h-4" /> },
            { id: 'actions', label: 'Actions', icon: <TrendingUp className="w-4 h-4" /> },
            { id: 'locations', label: 'Locations', icon: <MapPin className="w-4 h-4" /> },
            { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Sessions */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold">Recent Sessions</h4>
              <button
                onClick={() => onExportData('sessions')}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {filteredSessions.slice(0, 5).map(session => (
                <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getDeviceIcon(session.deviceInfo.type)}
                    <div>
                      <p className="font-medium text-sm">{session.deviceInfo.browser} on {session.deviceInfo.os}</p>
                      <p className="text-xs text-gray-600">{session.ipAddress}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={session.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                      {session.active ? 'Active' : 'Ended'}
                    </Badge>
                    <p className="text-xs text-gray-600 mt-1">
                      {session.startTime.toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Actions */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold">Recent Actions</h4>
              <button
                onClick={() => onExportData('actions')}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {filteredActions.slice(0, 5).map(action => (
                <div key={action.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{action.action}</p>
                    <p className="text-xs text-gray-600">{action.resource}</p>
                  </div>
                  <div className="text-right">
                    <Badge className={getRiskLevelColor(action.riskScore ? 'medium' : 'low')}>
                      {action.result}
                    </Badge>
                    <p className="text-xs text-gray-600 mt-1">
                      {action.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'sessions' && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold">Session History</h4>
            <div className="flex gap-2">
              <select
                value={filter.deviceType}
                onChange={(e) => setFilter({ ...filter, deviceType: e.target.value as ActivityFilter['deviceType'] })}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Devices</option>
                <option value="desktop">Desktop</option>
                <option value="mobile">Mobile</option>
                <option value="tablet">Tablet</option>
              </select>
              <button
                onClick={() => onExportData('sessions')}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              >
                <Download className="w-3 h-3" />
                Export
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Device</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Location</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Start Time</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Duration</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map(session => (
                  <tr key={session.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getDeviceIcon(session.deviceInfo.type)}
                        <div>
                          <p className="font-medium text-sm">{session.deviceInfo.browser}</p>
                          <p className="text-xs text-gray-600">{session.deviceInfo.os}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="text-sm">{session.ipAddress}</p>
                        {session.location && (
                          <p className="text-xs text-gray-600">
                            {session.location.city}, {session.location.country}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {session.startTime.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {session.duration ? `${Math.round(session.duration / 60000)}m` : 'Active'}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={session.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {session.active ? 'Active' : 'Ended'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'actions' && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold">Action History</h4>
            <div className="flex gap-2">
              <select
                value={filter.actionType}
                onChange={(e) => setFilter({ ...filter, actionType: e.target.value })}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Actions</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="view">View</option>
              </select>
              <button
                onClick={() => onExportData('actions')}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              >
                <Download className="w-3 h-3" />
                Export
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Action</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Resource</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Timestamp</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Result</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Risk</th>
                </tr>
              </thead>
              <tbody>
                {filteredActions.map(action => (
                  <tr key={action.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <p className="font-medium text-sm">{action.action}</p>
                      <p className="text-xs text-gray-600">{action.ipAddress}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm">{action.resource}</p>
                      {action.resourceId && (
                        <p className="text-xs text-gray-600">{action.resourceId}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {action.timestamp.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={
                        action.result === 'success' ? 'bg-green-100 text-green-800' :
                        action.result === 'failure' ? 'bg-red-100 text-red-800' :
                        'bg-orange-100 text-orange-800'
                      }>
                        {action.result}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      {action.riskScore && (
                        <Badge className={getRiskLevelColor(
                          action.riskScore > 70 ? 'high' :
                          action.riskScore > 30 ? 'medium' : 'low'
                        )}>
                          {action.riskScore > 70 ? 'High' :
                           action.riskScore > 30 ? 'Medium' : 'Low'}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'locations' && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold">Login Locations</h4>
            <p className="text-sm text-gray-600">
              {getTimeRangeLabel(filter.timeRange)} • {loginLocations.length} unique locations
            </p>
          </div>

          <div className="grid gap-4">
            {loginLocations.map((location, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{location.location.city}, {location.location.country}</p>
                    <p className="text-sm text-gray-600">{location.ipAddress}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={getRiskLevelColor(location.riskLevel)}>
                    {location.riskLevel} risk
                  </Badge>
                  <p className="text-xs text-gray-600 mt-1">
                    Last seen: {location.lastSeen.toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-600">
                    First seen: {location.firstSeen.toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold">Security Events</h4>
            <div className="flex gap-2">
              <select
                value={filter.riskLevel}
                onChange={(e) => setFilter({ ...filter, riskLevel: e.target.value as ActivityFilter['riskLevel'] })}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">All Levels</option>
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk</option>
              </select>
              <button
                onClick={() => onExportData('security')}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              >
                <Download className="w-3 h-3" />
                Export
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {securityEvents
              .filter(event => filter.riskLevel === 'all' || event.severity.toLowerCase() === filter.riskLevel)
              .map(event => (
                <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      event.severity === SecuritySeverity.CRITICAL ? 'bg-red-100' :
                      event.severity === SecuritySeverity.HIGH ? 'bg-orange-100' :
                      event.severity === SecuritySeverity.MEDIUM ? 'bg-yellow-100' :
                      'bg-green-100'
                    }`}>
                      <Shield className={`w-5 h-5 ${
                        event.severity === SecuritySeverity.CRITICAL ? 'text-red-600' :
                        event.severity === SecuritySeverity.HIGH ? 'text-orange-600' :
                        event.severity === SecuritySeverity.MEDIUM ? 'text-yellow-600' :
                        'text-green-600'
                      }`} />
                    </div>
                    <div>
                      <p className="font-medium">{event.type.replace('_', ' ').toUpperCase()}</p>
                      <p className="text-sm text-gray-600">{event.ipAddress}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={
                      event.severity === SecuritySeverity.CRITICAL ? 'bg-red-100 text-red-800' :
                      event.severity === SecuritySeverity.HIGH ? 'bg-orange-100 text-orange-800' :
                      event.severity === SecuritySeverity.MEDIUM ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }>
                      {event.severity}
                    </Badge>
                    <p className="text-xs text-gray-600 mt-1">
                      Risk Score: {event.riskScore}
                    </p>
                    <p className="text-xs text-gray-600">
                      {event.timestamp.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  )
}