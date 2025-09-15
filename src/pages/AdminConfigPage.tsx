import { useState } from 'react'
import { ProfessionalHeader } from '@/components/common'
import { Settings, Users, AlertTriangle, Cpu, Zap, Layers, Trash2, Edit, Plus, X } from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  role: string
  scope: string
  notifications: boolean
}

interface AlertRule {
  id: string
  name: string
  condition: string
  severity: string
  enabled: boolean
  autoEscalation: boolean
  notifications: boolean
  recipients: string
}

interface Webhook {
  id: string
  name: string
  endpoint: string
  events: string[]
  status: string
}

interface Integration {
  name: string
  type: string
  status: string
  lastSync: string
}

interface SystemComponent {
  component: string
  status: string
  uptime: string
  responseTime: string
}

interface Feature {
  name: string
  enabled: boolean
  description: string
}

// Utility functions
const getRoleColor = (role: string) => {
  const colors = {
    Admin: 'bg-red-100 text-red-800',
    Dispatcher: 'bg-blue-100 text-blue-800',
    'Station Manager': 'bg-green-100 text-green-800',
    'Ops Analyst': 'bg-purple-100 text-purple-800'
  }
  return colors[role as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getSeverityColor = (severity: string) => {
  const colors = {
    Critical: 'bg-red-100 text-red-800',
    High: 'bg-orange-100 text-orange-800',
    Medium: 'bg-yellow-100 text-yellow-800'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getStatusColor = (status: string) => {
  const colors = {
    Active: 'bg-green-100 text-green-800',
    Connected: 'bg-green-100 text-green-800',
    Healthy: 'bg-green-100 text-green-800',
    Training: 'bg-yellow-100 text-yellow-800',
    Warning: 'bg-yellow-100 text-yellow-800',
    Inactive: 'bg-red-100 text-red-800',
    Error: 'bg-red-100 text-red-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

// Toggle Switch Component
const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
      enabled ? 'bg-blue-600' : 'bg-gray-300'
    }`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        enabled ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
)

// Modal Component
const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode 
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// User Management Component
const UserManagement = ({ 
  users, 
  onAddUser, 
  onEditUser, 
  onDeleteUser, 
  onToggleNotifications 
}: {
  users: User[]
  onAddUser: () => void
  onEditUser: (user: User) => void
  onDeleteUser: (id: string) => void
  onToggleNotifications: (id: string) => void
}) => (
  <div>
    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
        <p className="text-sm text-gray-500 mt-1">Manage user accounts, roles, and permissions</p>
      </div>
      <button
        onClick={onAddUser}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>Add User</span>
      </button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Scope</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notifications</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getRoleColor(user.role)}`}>
                  {user.role}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.scope}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <ToggleSwitch 
                  enabled={user.notifications} 
                  onChange={() => onToggleNotifications(user.id)} 
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex space-x-3">
                  <button
                    onClick={() => onEditUser(user)}
                    className="text-blue-600 hover:text-blue-900 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteUser(user.id)}
                    className="text-red-600 hover:text-red-900 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)

// Alert Rules Component
const AlertRules = ({ 
  alertRules, 
  onAddAlert, 
  onEditAlert, 
  onDeleteAlert 
}: {
  alertRules: AlertRule[]
  onAddAlert: () => void
  onEditAlert: (alert: AlertRule) => void
  onDeleteAlert: (id: string) => void
}) => (
  <div>
    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Alert Rule Configuration</h2>
        <p className="text-sm text-gray-500 mt-1">Configure automated alert conditions and escalation paths</p>
      </div>
      <button
        onClick={onAddAlert}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>Add Rule</span>
      </button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rule Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {alertRules.map((alert) => (
            <tr key={alert.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{alert.name}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{alert.condition}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getSeverityColor(alert.severity)}`}>
                  {alert.severity}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{alert.recipients}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${alert.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {alert.enabled ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex space-x-3">
                  <button
                    onClick={() => onEditAlert(alert)}
                    className="text-blue-600 hover:text-blue-900 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteAlert(alert.id)}
                    className="text-red-600 hover:text-red-900 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)

// AI & Simulation Component
const AISimulation = ({ 
  enableAIFeatures, 
  onToggleAI, 
  confidenceThreshold, 
  onThresholdChange 
}: {
  enableAIFeatures: boolean
  onToggleAI: () => void
  confidenceThreshold: number
  onThresholdChange: (value: number) => void
}) => (
  <div>
    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">AI & Simulation Settings</h2>
        <p className="text-sm text-gray-500">Configure AI models and simulation parameters</p>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-600">Enable AI Features</span>
        <ToggleSwitch enabled={enableAIFeatures} onChange={onToggleAI} />
      </div>
    </div>
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-2">AI Model Configuration</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confidence Threshold: {confidenceThreshold}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={confidenceThreshold}
                onChange={(e) => onThresholdChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Auto-Fill Brief Assistant</span>
              <ToggleSwitch enabled={true} onChange={() => {}} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Intelligent Recommendations</span>
              <ToggleSwitch enabled={true} onChange={() => {}} />
            </div>
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Simulation Parameters</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Weather Impact Simulation</span>
              <ToggleSwitch enabled={true} onChange={() => {}} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Crew Fatigue Modeling</span>
              <ToggleSwitch enabled={true} onChange={() => {}} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Delay Propagation Analysis</span>
              <ToggleSwitch enabled={false} onChange={() => {}} />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

// Integrations Component
const Integrations = ({ 
  integrations, 
  webhooks, 
  onAddWebhook 
}: {
  integrations: Integration[]
  webhooks: Webhook[]
  onAddWebhook: () => void
}) => (
  <div>
    <div className="px-6 py-4 border-b border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900">System Integrations</h2>
      <p className="text-sm text-gray-500 mt-1">Manage external system connections and webhooks</p>
    </div>
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">External Systems</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {integrations.map((integration, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{integration.name}</h4>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getStatusColor(integration.status)}`}>
                  {integration.status}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-1">{integration.type}</p>
              <p className="text-xs text-gray-500">Last sync: {integration.lastSync}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Webhooks</h3>
          <button
            onClick={onAddWebhook}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Webhook</span>
          </button>
        </div>
        <div className="space-y-3">
          {webhooks.map((webhook) => (
            <div key={webhook.id} className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900">{webhook.name}</h4>
                <p className="text-sm text-gray-600">{webhook.endpoint}</p>
                <p className="text-xs text-gray-500">{webhook.events.join(', ')}</p>
              </div>
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getStatusColor(webhook.status)}`}>
                {webhook.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)

// System Health Component
const SystemHealth = ({ components }: { components: SystemComponent[] }) => (
  <div>
    <div className="px-6 py-4 border-b border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900">System Health Monitor</h2>
      <p className="text-sm text-gray-500 mt-1">Real-time system performance and health metrics</p>
    </div>
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {components.map((component, index) => (
          <div key={index} className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{component.component}</h4>
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getStatusColor(component.status)}`}>
                {component.status}
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Uptime:</span>
                <span className="text-gray-900">{component.uptime}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Response:</span>
                <span className="text-gray-900">{component.responseTime}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// Features Component
const Features = ({ 
  features, 
  onToggleFeature 
}: {
  features: Feature[]
  onToggleFeature: (index: number) => void
}) => (
  <div>
    <div className="px-6 py-4 border-b border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900">Feature Management</h2>
      <p className="text-sm text-gray-500 mt-1">Enable or disable system features</p>
    </div>
    <div className="p-6">
      <div className="space-y-4">
        {features.map((feature, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">{feature.name}</h4>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
            <ToggleSwitch 
              enabled={feature.enabled} 
              onChange={() => onToggleFeature(index)} 
            />
          </div>
        ))}
      </div>
    </div>
  </div>
)

export function AdminConfigPage() {
  const [activeTab, setActiveTab] = useState('user-management')
  const [confidenceThreshold, setConfidenceThreshold] = useState(75)
  const [enableAIFeatures, setEnableAIFeatures] = useState(true)

  // Modal states
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [showAddAlertModal, setShowAddAlertModal] = useState(false)

  // Data states
  const [users, setUsers] = useState<User[]>([
    { id: '1', name: 'Jane Smith', email: 'jane.smith@airline.com', role: 'Admin', scope: 'Global', notifications: true },
    { id: '2', name: 'John Doe', email: 'john.doe@airline.com', role: 'Dispatcher', scope: 'North America', notifications: true },
    { id: '3', name: 'Sam Wilson', email: 'sam.wilson@airline.com', role: 'Station Manager', scope: 'JFK', notifications: false }
  ])

  const [alertRules, setAlertRules] = useState<AlertRule[]>([
    { id: '1', name: 'Flight Delay Alert', condition: 'Delay greater than 30 minutes', severity: 'High', enabled: true, autoEscalation: true, notifications: true, recipients: 'Operations Team' },
    { id: '2', name: 'Weather Impact Alert', condition: 'Visibility less than 1km OR Wind greater than 15m/s', severity: 'Critical', enabled: true, autoEscalation: true, notifications: true, recipients: 'All Dispatchers' },
    { id: '3', name: 'Crew Fatigue Alert', condition: 'Fatigue score greater than 80%', severity: 'Medium', enabled: true, autoEscalation: true, notifications: false, recipients: 'Crew Schedulers' }
  ])

  const [webhooks] = useState<Webhook[]>([
    { id: '1', name: 'Teams - Critical Alerts', endpoint: 'https://outlook.office.com/webhook/abc123', events: ['Critical Alert', 'Emergency Disruption'], status: 'Active' },
    { id: '2', name: 'Slack - Ops Channel', endpoint: 'https://hooks.slack.com/services/xyz789', events: ['Alert Updates', 'Recommendation Created'], status: 'Inactive' }
  ])

  const integrations: Integration[] = [
    { name: 'Supabase Database', type: 'Database', status: 'Connected', lastSync: '2 minutes ago' },
    { name: 'OpenWeather API', type: 'Weather', status: 'Connected', lastSync: '5 minutes ago' },
    { name: 'ACARS Data Feed', type: 'Aircraft', status: 'Connected', lastSync: '1 minute ago' },
    { name: 'Crew Management System', type: 'HR', status: 'Error', lastSync: '2 hours ago' }
  ]

  const systemHealth: SystemComponent[] = [
    { component: 'API Gateway', status: 'Healthy', uptime: '99.98%', responseTime: '45ms' },
    { component: 'Database Cluster', status: 'Healthy', uptime: '99.95%', responseTime: '12ms' },
    { component: 'Weather Service', status: 'Healthy', uptime: '99.92%', responseTime: '180ms' },
    { component: 'AI Processing', status: 'Warning', uptime: '98.85%', responseTime: '320ms' }
  ]

  const [features, setFeatures] = useState<Feature[]>([
    { name: 'Real-time Flight Tracking', enabled: true, description: 'Live aircraft position updates' },
    { name: 'Predictive Delay Analytics', enabled: true, description: 'AI-powered delay predictions' },
    { name: 'Crew Fatigue Monitoring', enabled: true, description: 'Biometric fatigue tracking' },
    { name: 'Weather Impact Simulation', enabled: true, description: 'Weather-based operational planning' },
    { name: 'Passenger Flow Optimization', enabled: false, description: 'Terminal congestion management' },
    { name: 'Automated Gate Assignment', enabled: false, description: 'AI-driven gate optimization' }
  ])

  const tabs = [
    { id: 'user-management', label: 'User Management', icon: Users },
    { id: 'alert-rules', label: 'Alert Rules', icon: AlertTriangle },
    { id: 'ai-simulation', label: 'AI & Simulation', icon: Cpu },
    { id: 'integrations', label: 'Integrations', icon: Zap },
    { id: 'system-health', label: 'System Health', icon: Layers },
    { id: 'features', label: 'Features', icon: Settings }
  ]

  // Event handlers
  const handleToggleUserNotifications = (userId: string) => {
    setUsers(users.map(user =>
      user.id === userId ? { ...user, notifications: !user.notifications } : user
    ))
  }

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter(user => user.id !== userId))
  }

  const handleDeleteAlert = (alertId: string) => {
    setAlertRules(alertRules.filter(alert => alert.id !== alertId))
  }

  const handleToggleFeature = (index: number) => {
    setFeatures(features.map((feature, i) =>
      i === index ? { ...feature, enabled: !feature.enabled } : feature
    ))
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'user-management':
        return (
          <UserManagement
            users={users}
            onAddUser={() => setShowAddUserModal(true)}
            onEditUser={() => {}}
            onDeleteUser={handleDeleteUser}
            onToggleNotifications={handleToggleUserNotifications}
          />
        )
      case 'alert-rules':
        return (
          <AlertRules
            alertRules={alertRules}
            onAddAlert={() => setShowAddAlertModal(true)}
            onEditAlert={() => {}}
            onDeleteAlert={handleDeleteAlert}
          />
        )
      case 'ai-simulation':
        return (
          <AISimulation
            enableAIFeatures={enableAIFeatures}
            onToggleAI={() => setEnableAIFeatures(!enableAIFeatures)}
            confidenceThreshold={confidenceThreshold}
            onThresholdChange={setConfidenceThreshold}
          />
        )
      case 'integrations':
        return (
          <Integrations
            integrations={integrations}
            webhooks={webhooks}
            onAddWebhook={() => {}}
          />
        )
      case 'system-health':
        return <SystemHealth components={systemHealth} />
      case 'features':
        return (
          <Features
            features={features}
            onToggleFeature={handleToggleFeature}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-white">
      <ProfessionalHeader
        title="Admin & Configuration"
        subtitle="Manage users, alerts, AI models, and system integrations"
        icon={Settings}
        iconGradient="from-purple-600 via-purple-500 to-indigo-500"
      />

      <div className="p-8">
        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-8 bg-gray-100 p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {renderTabContent()}
        </div>

        {/* Modals */}
        <Modal
          isOpen={showAddUserModal}
          onClose={() => setShowAddUserModal(false)}
          title="Add New User"
        >
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              placeholder="Email Address"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Viewer</option>
              <option>Dispatcher</option>
              <option>Station Manager</option>
              <option>Admin</option>
            </select>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowAddUserModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                Add User
              </button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={showAddAlertModal}
          onClose={() => setShowAddAlertModal(false)}
          title="Add Alert Rule"
        >
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Rule Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Condition"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowAddAlertModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                Add Rule
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}