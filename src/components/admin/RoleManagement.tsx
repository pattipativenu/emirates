import React, { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  AirlineRole, 
  AirlineRoleName, 
  Permission, 
  ResourceType, 
  ActionType,
  AccessLevel,
  RoleTemplate 
} from '@/types/admin'
import { Shield, Users, Settings, Plus, Edit, Trash2, Eye } from 'lucide-react'

interface RoleManagementProps {
  roles: AirlineRole[]
  templates: RoleTemplate[]
  onCreateRole: (role: Partial<AirlineRole>) => void
  onUpdateRole: (roleId: string, updates: Partial<AirlineRole>) => void
  onDeleteRole: (roleId: string) => void
}

export const RoleManagement: React.FC<RoleManagementProps> = ({
  roles,
  templates,
  onCreateRole,
  onUpdateRole,
  onDeleteRole
}) => {
  const [selectedRole, setSelectedRole] = useState<AirlineRole | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showPermissionMatrix, setShowPermissionMatrix] = useState(false)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Role Management</h2>
          <p className="text-gray-600">Manage airline operational roles and permissions</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowPermissionMatrix(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Eye className="w-4 h-4" />
            Permission Matrix
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Create Role
          </button>
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            onEdit={() => setSelectedRole(role)}
            onDelete={() => onDeleteRole(role.id)}
          />
        ))}
      </div>

      {/* Permission Matrix Modal */}
      {showPermissionMatrix && (
        <PermissionMatrix
          roles={roles}
          onClose={() => setShowPermissionMatrix(false)}
        />
      )}

      {/* Create/Edit Role Modal */}
      {(showCreateModal || selectedRole) && (
        <RoleEditor
          role={selectedRole}
          templates={templates}
          onSave={(roleData) => {
            if (selectedRole) {
              onUpdateRole(selectedRole.id, roleData)
            } else {
              onCreateRole(roleData)
            }
            setSelectedRole(null)
            setShowCreateModal(false)
          }}
          onCancel={() => {
            setSelectedRole(null)
            setShowCreateModal(false)
          }}
        />
      )}
    </div>
  )
}

const RoleCard: React.FC<{
  role: AirlineRole
  onEdit: () => void
  onDelete: () => void
}> = ({ role, onEdit, onDelete }) => {
  const getAccessLevelColor = (level: AccessLevel) => {
    switch (level) {
      case AccessLevel.GLOBAL: return 'bg-red-100 text-red-800'
      case AccessLevel.REGIONAL: return 'bg-orange-100 text-orange-800'
      case AccessLevel.STATION: return 'bg-blue-100 text-blue-800'
      case AccessLevel.DEPARTMENT: return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-600" />
          <div>
            <h3 className="font-semibold text-lg">{role.displayName}</h3>
            <p className="text-sm text-gray-600">{role.name}</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onEdit}
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-700 mb-4">{role.description}</p>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Access Level:</span>
          <Badge className={getAccessLevelColor(role.accessLevel)}>
            {role.accessLevel}
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Permissions:</span>
          <span className="text-sm text-gray-600">{role.permissions.length}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Hierarchy Level:</span>
          <span className="text-sm text-gray-600">{role.hierarchy}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Can Delegate:</span>
          <Badge className={role.canDelegate ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
            {role.canDelegate ? 'Yes' : 'No'}
          </Badge>
        </div>
      </div>
    </Card>
  )
}

const PermissionMatrix: React.FC<{
  roles: AirlineRole[]
  onClose: () => void
}> = ({ roles, onClose }) => {
  const resources = Object.values(ResourceType)
  const actions = Object.values(ActionType)

  const hasPermission = (role: AirlineRole, resource: ResourceType, action: ActionType): boolean => {
    return role.permissions.some(p => p.resource === resource && p.action === action)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-6xl max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Permission Matrix</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr>
                <th className="border p-2 bg-gray-50">Role / Resource</th>
                {resources.map(resource => (
                  <th key={resource} className="border p-2 bg-gray-50 text-xs">
                    {resource.replace('_', ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map(role => (
                <tr key={role.id}>
                  <td className="border p-2 font-medium">{role.displayName}</td>
                  {resources.map(resource => (
                    <td key={resource} className="border p-1">
                      <div className="flex flex-wrap gap-1">
                        {actions.map(action => (
                          <span
                            key={action}
                            className={`text-xs px-1 py-0.5 rounded ${
                              hasPermission(role, resource, action)
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            {action.charAt(0).toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

const RoleEditor: React.FC<{
  role: AirlineRole | null
  templates: RoleTemplate[]
  onSave: (role: Partial<AirlineRole>) => void
  onCancel: () => void
}> = ({ role, templates, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<AirlineRole>>({
    name: role?.name || AirlineRoleName.VIEWER,
    displayName: role?.displayName || '',
    description: role?.description || '',
    accessLevel: role?.accessLevel || AccessLevel.STATION,
    permissions: role?.permissions || [],
    hierarchy: role?.hierarchy || 1,
    canDelegate: role?.canDelegate || false,
    maxDelegationLevel: role?.maxDelegationLevel || 0,
    restrictions: role?.restrictions || []
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">
            {role ? 'Edit Role' : 'Create New Role'}
          </h3>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Role Name</label>
            <select
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value as AirlineRoleName })}
              className="w-full p-2 border rounded-lg"
              required
            >
              {Object.values(AirlineRoleName).map(name => (
                <option key={name} value={name}>
                  {name.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Display Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="w-full p-2 border rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2 border rounded-lg"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Access Level</label>
              <select
                value={formData.accessLevel}
                onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value as AccessLevel })}
                className="w-full p-2 border rounded-lg"
              >
                {Object.values(AccessLevel).map(level => (
                  <option key={level} value={level}>
                    {level.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Hierarchy Level</label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.hierarchy}
                onChange={(e) => setFormData({ ...formData, hierarchy: parseInt(e.target.value) })}
                className="w-full p-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.canDelegate}
                onChange={(e) => setFormData({ ...formData, canDelegate: e.target.checked })}
              />
              Can Delegate Permissions
            </label>

            {formData.canDelegate && (
              <div>
                <label className="block text-sm font-medium mb-1">Max Delegation Level</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  value={formData.maxDelegationLevel}
                  onChange={(e) => setFormData({ ...formData, maxDelegationLevel: parseInt(e.target.value) })}
                  className="w-20 p-2 border rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {role ? 'Update Role' : 'Create Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}