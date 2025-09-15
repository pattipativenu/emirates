import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  EnhancedUser, 
  AirlineRole, 
  RoleAssignment as RoleAssignmentType,
  AccessScope,
  AccessLevel,
  TemporaryAccess 
} from '@/types/admin'
import { 
  Users, 
  Shield, 
  Clock, 
  MapPin, 
  Building, 
  Globe,
  Plus,
  X,
  Calendar,
  AlertTriangle
} from 'lucide-react'

interface RoleAssignmentProps {
  user: EnhancedUser
  availableRoles: AirlineRole[]
  currentAssignments: RoleAssignmentType[]
  onAssignRole: (assignment: Partial<RoleAssignmentType>) => void
  onRevokeRole: (assignmentId: string) => void
  onUpdateAssignment: (assignmentId: string, updates: Partial<RoleAssignmentType>) => void
}

export const RoleAssignment: React.FC<RoleAssignmentProps> = ({
  user,
  availableRoles,
  currentAssignments,
  onAssignRole,
  onRevokeRole,
  onUpdateAssignment
}) => {
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showTemporaryModal, setShowTemporaryModal] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<RoleAssignmentType | null>(null)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Role Assignments</h3>
          <p className="text-gray-600">
            Manage roles and permissions for {user.personalInfo.firstName} {user.personalInfo.lastName}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTemporaryModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            <Clock className="w-4 h-4" />
            Temporary Access
          </button>
          <button
            onClick={() => setShowAssignModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Assign Role
          </button>
        </div>
      </div>

      {/* Current Role Assignments */}
      <div className="grid gap-4">
        {/* Primary Role */}
        <Card className="p-6 border-l-4 border-l-blue-500">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-blue-600" />
              <div>
                <h4 className="font-semibold text-lg">Primary Role</h4>
                <p className="text-sm text-gray-600">{user.authorization.primaryRole.displayName}</p>
              </div>
            </div>
            <Badge className="bg-blue-100 text-blue-800">Primary</Badge>
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm font-medium text-gray-700">Access Level:</span>
              <p className="text-sm">{user.authorization.primaryRole.accessLevel}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-700">Permissions:</span>
              <p className="text-sm">{user.authorization.primaryRole.permissions.length} permissions</p>
            </div>
          </div>

          <AccessScopeDisplay scope={user.authorization.accessScope} />
        </Card>

        {/* Additional Roles */}
        {currentAssignments.map((assignment) => {
          const role = availableRoles.find(r => r.id === assignment.roleId)
          if (!role) return null

          return (
            <RoleAssignmentCard
              key={assignment.id}
              assignment={assignment}
              role={role}
              onEdit={() => setSelectedAssignment(assignment)}
              onRevoke={() => onRevokeRole(assignment.id)}
            />
          )
        })}

        {/* Temporary Access */}
        {user.authorization.temporaryAccess
          .filter(temp => temp.active && temp.expiresAt > new Date())
          .map((tempAccess) => {
            const role = availableRoles.find(r => r.id === tempAccess.roleId)
            if (!role) return null

            return (
              <TemporaryAccessCard
                key={tempAccess.id}
                temporaryAccess={tempAccess}
                role={role}
              />
            )
          })}
      </div>

      {/* Assign Role Modal */}
      {showAssignModal && (
        <AssignRoleModal
          user={user}
          availableRoles={availableRoles}
          currentAssignments={currentAssignments}
          onAssign={onAssignRole}
          onClose={() => setShowAssignModal(false)}
        />
      )}

      {/* Temporary Access Modal */}
      {showTemporaryModal && (
        <TemporaryAccessModal
          user={user}
          availableRoles={availableRoles}
          onAssign={(tempAccess) => {
            // Handle temporary access assignment
            console.log('Temporary access assigned:', tempAccess)
          }}
          onClose={() => setShowTemporaryModal(false)}
        />
      )}

      {/* Edit Assignment Modal */}
      {selectedAssignment && (
        <EditAssignmentModal
          assignment={selectedAssignment}
          role={availableRoles.find(r => r.id === selectedAssignment.roleId)!}
          onUpdate={(updates) => {
            onUpdateAssignment(selectedAssignment.id, updates)
            setSelectedAssignment(null)
          }}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </div>
  )
}

const RoleAssignmentCard: React.FC<{
  assignment: RoleAssignmentType
  role: AirlineRole
  onEdit: () => void
  onRevoke: () => void
}> = ({ assignment, role, onEdit, onRevoke }) => {
  const isExpiring = assignment.expiresAt && 
    new Date(assignment.expiresAt).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000 // 7 days

  return (
    <Card className="p-6">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-green-600" />
          <div>
            <h4 className="font-semibold">{role.displayName}</h4>
            <p className="text-sm text-gray-600">{role.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isExpiring && (
            <Badge className="bg-orange-100 text-orange-800">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Expiring Soon
            </Badge>
          )}
          <button
            onClick={onEdit}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            Edit
          </button>
          <button
            onClick={onRevoke}
            className="text-red-600 hover:text-red-800 text-sm"
          >
            Revoke
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div>
          <span className="font-medium text-gray-700">Assigned:</span>
          <p>{new Date(assignment.assignedAt).toLocaleDateString()}</p>
        </div>
        {assignment.expiresAt && (
          <div>
            <span className="font-medium text-gray-700">Expires:</span>
            <p>{new Date(assignment.expiresAt).toLocaleDateString()}</p>
          </div>
        )}
        <div>
          <span className="font-medium text-gray-700">Status:</span>
          <Badge className={assignment.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
            {assignment.active ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      {assignment.scope && <AccessScopeDisplay scope={assignment.scope} />}
    </Card>
  )
}

const TemporaryAccessCard: React.FC<{
  temporaryAccess: TemporaryAccess
  role: AirlineRole
}> = ({ temporaryAccess, role }) => {
  const timeRemaining = temporaryAccess.expiresAt.getTime() - Date.now()
  const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))

  return (
    <Card className="p-6 border-l-4 border-l-orange-500">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <Clock className="w-6 h-6 text-orange-600" />
          <div>
            <h4 className="font-semibold">{role.displayName}</h4>
            <p className="text-sm text-gray-600">Temporary Access</p>
          </div>
        </div>
        <Badge className="bg-orange-100 text-orange-800">
          {hoursRemaining}h remaining
        </Badge>
      </div>

      <div className="mt-4">
        <p className="text-sm text-gray-700">
          <span className="font-medium">Reason:</span> {temporaryAccess.reason}
        </p>
        <p className="text-sm text-gray-700 mt-1">
          <span className="font-medium">Expires:</span> {temporaryAccess.expiresAt.toLocaleString()}
        </p>
      </div>
    </Card>
  )
}

const AccessScopeDisplay: React.FC<{ scope: AccessScope }> = ({ scope }) => {
  const getScopeIcon = () => {
    switch (scope.level) {
      case AccessLevel.GLOBAL: return <Globe className="w-4 h-4" />
      case AccessLevel.REGIONAL: return <MapPin className="w-4 h-4" />
      case AccessLevel.STATION: return <Building className="w-4 h-4" />
      case AccessLevel.DEPARTMENT: return <Users className="w-4 h-4" />
    }
  }

  return (
    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2 mb-2">
        {getScopeIcon()}
        <span className="font-medium text-sm">Access Scope: {scope.level}</span>
      </div>
      
      {scope.regions && scope.regions.length > 0 && (
        <div className="text-sm text-gray-600">
          <span className="font-medium">Regions:</span> {scope.regions.join(', ')}
        </div>
      )}
      
      {scope.stations && scope.stations.length > 0 && (
        <div className="text-sm text-gray-600">
          <span className="font-medium">Stations:</span> {scope.stations.join(', ')}
        </div>
      )}
      
      {scope.departments && scope.departments.length > 0 && (
        <div className="text-sm text-gray-600">
          <span className="font-medium">Departments:</span> {scope.departments.join(', ')}
        </div>
      )}
    </div>
  )
}

const AssignRoleModal: React.FC<{
  user: EnhancedUser
  availableRoles: AirlineRole[]
  currentAssignments: RoleAssignmentType[]
  onAssign: (assignment: Partial<RoleAssignmentType>) => void
  onClose: () => void
}> = ({ user, availableRoles, currentAssignments, onAssign, onClose }) => {
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [reason, setReason] = useState('')
  const [scope, setScope] = useState<AccessScope>({
    level: AccessLevel.STATION,
    stations: [],
    regions: [],
    departments: []
  })

  const assignedRoleIds = new Set([
    user.authorization.primaryRole.id,
    ...currentAssignments.map(a => a.roleId)
  ])

  const unassignedRoles = availableRoles.filter(role => !assignedRoleIds.has(role.id))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    onAssign({
      userId: user.id,
      roleId: selectedRoleId,
      assignedBy: 'current-user-id', // This should come from auth context
      assignedAt: new Date(),
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      scope,
      reason: reason || undefined,
      active: true
    })
    
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Assign Role</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Select Role</label>
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full p-2 border rounded-lg"
              required
            >
              <option value="">Choose a role...</option>
              {unassignedRoles.map(role => (
                <option key={role.id} value={role.id}>
                  {role.displayName} - {role.accessLevel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Access Scope Level</label>
            <select
              value={scope.level}
              onChange={(e) => setScope({ ...scope, level: e.target.value as AccessLevel })}
              className="w-full p-2 border rounded-lg"
            >
              {Object.values(AccessLevel).map(level => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {scope.level === AccessLevel.REGIONAL && (
            <div>
              <label className="block text-sm font-medium mb-1">Regions (comma-separated)</label>
              <input
                type="text"
                value={scope.regions?.join(', ') || ''}
                onChange={(e) => setScope({ 
                  ...scope, 
                  regions: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                })}
                className="w-full p-2 border rounded-lg"
                placeholder="e.g., Middle East, Europe, Asia"
              />
            </div>
          )}

          {scope.level === AccessLevel.STATION && (
            <div>
              <label className="block text-sm font-medium mb-1">Stations (comma-separated)</label>
              <input
                type="text"
                value={scope.stations?.join(', ') || ''}
                onChange={(e) => setScope({ 
                  ...scope, 
                  stations: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                })}
                className="w-full p-2 border rounded-lg"
                placeholder="e.g., DXB, LHR, JFK"
              />
            </div>
          )}

          {scope.level === AccessLevel.DEPARTMENT && (
            <div>
              <label className="block text-sm font-medium mb-1">Departments (comma-separated)</label>
              <input
                type="text"
                value={scope.departments?.join(', ') || ''}
                onChange={(e) => setScope({ 
                  ...scope, 
                  departments: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                })}
                className="w-full p-2 border rounded-lg"
                placeholder="e.g., Operations, Maintenance, Safety"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Expiration Date (Optional)</label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full p-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reason for Assignment</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2 border rounded-lg"
              rows={3}
              placeholder="Explain why this role is being assigned..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Assign Role
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const TemporaryAccessModal: React.FC<{
  user: EnhancedUser
  availableRoles: AirlineRole[]
  onAssign: (tempAccess: Partial<TemporaryAccess>) => void
  onClose: () => void
}> = ({ user, availableRoles, onAssign, onClose }) => {
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [duration, setDuration] = useState('24') // hours
  const [reason, setReason] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + parseInt(duration))
    
    onAssign({
      roleId: selectedRoleId,
      grantedBy: 'current-user-id', // This should come from auth context
      grantedAt: new Date(),
      expiresAt,
      reason,
      active: true
    })
    
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Grant Temporary Access</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Select Role</label>
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full p-2 border rounded-lg"
              required
            >
              <option value="">Choose a role...</option>
              {availableRoles.map(role => (
                <option key={role.id} value={role.id}>
                  {role.displayName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Duration (hours)</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full p-2 border rounded-lg"
            >
              <option value="1">1 hour</option>
              <option value="4">4 hours</option>
              <option value="8">8 hours</option>
              <option value="24">24 hours</option>
              <option value="72">3 days</option>
              <option value="168">1 week</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2 border rounded-lg"
              rows={3}
              placeholder="Explain why temporary access is needed..."
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
              Grant Access
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const EditAssignmentModal: React.FC<{
  assignment: RoleAssignmentType
  role: AirlineRole
  onUpdate: (updates: Partial<RoleAssignmentType>) => void
  onClose: () => void
}> = ({ assignment, role, onUpdate, onClose }) => {
  const [expiresAt, setExpiresAt] = useState(
    assignment.expiresAt ? assignment.expiresAt.toISOString().slice(0, 16) : ''
  )
  const [active, setActive] = useState(assignment.active)
  const [reason, setReason] = useState(assignment.reason || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    onUpdate({
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      active,
      reason: reason || undefined
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Edit Role Assignment</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="font-medium">{role.displayName}</p>
          <p className="text-sm text-gray-600">{role.description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              <span className="text-sm font-medium">Active</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Expiration Date</label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full p-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2 border rounded-lg"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Update Assignment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}