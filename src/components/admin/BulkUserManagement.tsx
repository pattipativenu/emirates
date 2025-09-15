import React, { useState, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  BulkUserOperation,
  BulkOperationType,
  BulkOperationStatus,
  BulkOperationResult,
  UserImportData,
  UserExportData,
  EnhancedUser,
  AirlineRole
} from '@/types/admin'
import { 
  Upload, 
  Download, 
  Users, 
  FileText, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  RefreshCw,
  Play,
  Pause,
  X,
  Eye,
  Settings
} from 'lucide-react'

interface BulkUserManagementProps {
  users: EnhancedUser[]
  roles: AirlineRole[]
  operations: BulkUserOperation[]
  onImportUsers: (data: UserImportData[]) => Promise<BulkUserOperation>
  onExportUsers: (userIds: string[]) => Promise<UserExportData[]>
  onBulkOperation: (type: BulkOperationType, userIds: string[], parameters: Record<string, any>) => Promise<BulkUserOperation>
  onCancelOperation: (operationId: string) => void
}

interface ImportPreview {
  data: UserImportData[]
  errors: { row: number; field: string; message: string }[]
  duplicates: { row: number; email: string; existingUserId?: string }[]
}

export const BulkUserManagement: React.FC<BulkUserManagementProps> = ({
  users,
  roles,
  operations,
  onImportUsers,
  onExportUsers,
  onBulkOperation,
  onCancelOperation
}) => {
  const [activeTab, setActiveTab] = useState<'import' | 'export' | 'operations' | 'bulk-actions'>('import')
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set())
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showOperationDetails, setShowOperationDetails] = useState<string | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    try {
      const text = await file.text()
      const preview = await parseCSVFile(text)
      setImportPreview(preview)
    } catch (error) {
      console.error('Failed to parse file:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const parseCSVFile = async (csvText: string): Promise<ImportPreview> => {
    const lines = csvText.split('\n').filter(line => line.trim())
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    
    const requiredFields = ['firstname', 'lastname', 'email', 'employeeid', 'role']
    const missingFields = requiredFields.filter(field => !headers.includes(field))
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`)
    }

    const data: UserImportData[] = []
    const errors: ImportPreview['errors'] = []
    const duplicates: ImportPreview['duplicates'] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
      const row: Partial<UserImportData> = {}

      headers.forEach((header, index) => {
        const value = values[index] || ''
        switch (header) {
          case 'firstname':
            row.firstName = value
            break
          case 'lastname':
            row.lastName = value
            break
          case 'email':
            row.email = value
            break
          case 'employeeid':
            row.employeeId = value
            break
          case 'role':
            row.role = value
            break
          case 'department':
            row.department = value
            break
          case 'phone':
            row.phone = value
            break
          case 'location':
            row.location = value
            break
        }
      })

      // Validate required fields
      const rowErrors: string[] = []
      if (!row.firstName) rowErrors.push('First name is required')
      if (!row.lastName) rowErrors.push('Last name is required')
      if (!row.email) rowErrors.push('Email is required')
      if (!row.employeeId) rowErrors.push('Employee ID is required')
      if (!row.role) rowErrors.push('Role is required')

      // Validate email format
      if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        rowErrors.push('Invalid email format')
      }

      // Check for duplicates
      const existingUser = users.find(u => u.personalInfo.email === row.email)
      if (existingUser) {
        duplicates.push({
          row: i + 1,
          email: row.email!,
          existingUserId: existingUser.id
        })
      }

      // Validate role exists
      if (row.role && !roles.find(r => r.name === row.role)) {
        rowErrors.push(`Role '${row.role}' does not exist`)
      }

      if (rowErrors.length > 0) {
        rowErrors.forEach(error => {
          errors.push({ row: i + 1, field: 'validation', message: error })
        })
      } else {
        data.push(row as UserImportData)
      }
    }

    return { data, errors, duplicates }
  }

  const handleImport = async () => {
    if (!importPreview || importPreview.errors.length > 0) return

    setIsProcessing(true)
    try {
      await onImportUsers(importPreview.data)
      setImportPreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      console.error('Import failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleExport = async () => {
    const userIds = selectedUsers.size > 0 ? Array.from(selectedUsers) : users.map(u => u.id)
    
    setIsProcessing(true)
    try {
      const exportData = await onExportUsers(userIds)
      downloadCSV(exportData)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadCSV = (data: UserExportData[]) => {
    const headers = ['firstName', 'lastName', 'email', 'employeeId', 'role', 'department', 'phone', 'location', 'status', 'lastLogin', 'createdAt']
    const csvContent = [
      headers.join(','),
      ...data.map(user => 
        headers.map(header => {
          const value = user[header as keyof UserExportData]
          return typeof value === 'string' ? `"${value}"` : value
        }).join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `emirates-users-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleBulkAction = async (type: BulkOperationType, parameters: Record<string, any> = {}) => {
    if (selectedUsers.size === 0) return

    setIsProcessing(true)
    try {
      await onBulkOperation(type, Array.from(selectedUsers), parameters)
      setSelectedUsers(new Set())
    } catch (error) {
      console.error('Bulk operation failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const toggleUserSelection = (userId: string) => {
    const newSelection = new Set(selectedUsers)
    if (newSelection.has(userId)) {
      newSelection.delete(userId)
    } else {
      newSelection.add(userId)
    }
    setSelectedUsers(newSelection)
  }

  const selectAllUsers = () => {
    setSelectedUsers(new Set(users.map(u => u.id)))
  }

  const clearSelection = () => {
    setSelectedUsers(new Set())
  }

  const getOperationStatusColor = (status: BulkOperationStatus) => {
    switch (status) {
      case BulkOperationStatus.COMPLETED: return 'bg-green-100 text-green-800'
      case BulkOperationStatus.FAILED: return 'bg-red-100 text-red-800'
      case BulkOperationStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-800'
      case BulkOperationStatus.CANCELLED: return 'bg-gray-100 text-gray-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getOperationIcon = (status: BulkOperationStatus) => {
    switch (status) {
      case BulkOperationStatus.COMPLETED: return <CheckCircle className="w-4 h-4" />
      case BulkOperationStatus.FAILED: return <XCircle className="w-4 h-4" />
      case BulkOperationStatus.IN_PROGRESS: return <RefreshCw className="w-4 h-4 animate-spin" />
      case BulkOperationStatus.CANCELLED: return <X className="w-4 h-4" />
      default: return <Pause className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Bulk User Management</h3>
        <p className="text-gray-600">
          Import, export, and perform bulk operations on user accounts.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'import', label: 'Import Users', icon: <Upload className="w-4 h-4" /> },
            { id: 'export', label: 'Export Users', icon: <Download className="w-4 h-4" /> },
            { id: 'bulk-actions', label: 'Bulk Actions', icon: <Settings className="w-4 h-4" /> },
            { id: 'operations', label: 'Operations', icon: <FileText className="w-4 h-4" /> }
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

      {/* Import Tab */}
      {activeTab === 'import' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h4 className="font-semibold mb-4">Import Users from CSV</h4>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">
                  Upload a CSV file with user data. Required columns: firstName, lastName, email, employeeId, role
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {isProcessing ? 'Processing...' : 'Choose CSV File'}
                </button>
              </div>

              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">CSV Format Requirements:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>First row must contain column headers</li>
                  <li>Required columns: firstName, lastName, email, employeeId, role</li>
                  <li>Optional columns: department, phone, location</li>
                  <li>Email addresses must be unique</li>
                  <li>Role must match existing role names</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Import Preview */}
          {importPreview && (
            <Card className="p-6">
              <h4 className="font-semibold mb-4">Import Preview</h4>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{importPreview.data.length}</p>
                  <p className="text-sm text-gray-600">Valid Records</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{importPreview.errors.length}</p>
                  <p className="text-sm text-gray-600">Errors</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">{importPreview.duplicates.length}</p>
                  <p className="text-sm text-gray-600">Duplicates</p>
                </div>
              </div>

              {/* Errors */}
              {importPreview.errors.length > 0 && (
                <div className="mb-4">
                  <h5 className="font-medium text-red-800 mb-2">Errors Found:</h5>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {importPreview.errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-700">
                        Row {error.row}: {error.message}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Duplicates */}
              {importPreview.duplicates.length > 0 && (
                <div className="mb-4">
                  <h5 className="font-medium text-orange-800 mb-2">Duplicate Emails:</h5>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {importPreview.duplicates.map((duplicate, index) => (
                      <p key={index} className="text-sm text-orange-700">
                        Row {duplicate.row}: {duplicate.email} (already exists)
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={handleImport}
                  disabled={importPreview.errors.length > 0 || isProcessing}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? 'Importing...' : `Import ${importPreview.data.length} Users`}
                </button>
                <button
                  onClick={() => setImportPreview(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Export Tab */}
      {activeTab === 'export' && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4">Export Users to CSV</h4>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Export Selection</p>
                <p className="text-sm text-gray-600">
                  {selectedUsers.size > 0 
                    ? `${selectedUsers.size} selected users` 
                    : `All ${users.length} users`}
                </p>
              </div>
              <button
                onClick={handleExport}
                disabled={isProcessing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {isProcessing ? 'Exporting...' : 'Export CSV'}
              </button>
            </div>

            <div className="text-sm text-gray-600">
              <p className="font-medium mb-2">Export includes:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Personal information (name, email, employee ID)</li>
                <li>Role and department assignments</li>
                <li>Account status and creation date</li>
                <li>Last login information</li>
                <li>Contact information (if available)</li>
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Bulk Actions Tab */}
      {activeTab === 'bulk-actions' && (
        <div className="space-y-6">
          {/* User Selection */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold">Select Users</h4>
              <div className="flex gap-2">
                <button
                  onClick={selectAllUsers}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Select All
                </button>
                <button
                  onClick={clearSelection}
                  className="text-gray-600 hover:text-gray-800 text-sm"
                >
                  Clear Selection
                </button>
              </div>
            </div>

            <div className="mb-4">
              <Badge className="bg-blue-100 text-blue-800">
                {selectedUsers.size} users selected
              </Badge>
            </div>

            <div className="max-h-60 overflow-y-auto border rounded-lg">
              {users.map(user => (
                <div
                  key={user.id}
                  className={`flex items-center gap-3 p-3 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                    selectedUsers.has(user.id) ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => toggleUserSelection(user.id)}
                >
                  <input
                    type="checkbox"
                    checked={selectedUsers.has(user.id)}
                    onChange={() => toggleUserSelection(user.id)}
                    className="rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium">
                      {user.personalInfo.firstName} {user.personalInfo.lastName}
                    </p>
                    <p className="text-sm text-gray-600">{user.personalInfo.email}</p>
                  </div>
                  <Badge className={
                    user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }>
                    {user.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Bulk Actions */}
          <Card className="p-6">
            <h4 className="font-semibold mb-4">Bulk Actions</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleBulkAction(BulkOperationType.ACTIVATE)}
                disabled={selectedUsers.size === 0 || isProcessing}
                className="flex items-center gap-2 p-4 border rounded-lg hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <p className="font-medium">Activate Users</p>
                  <p className="text-sm text-gray-600">Enable selected user accounts</p>
                </div>
              </button>

              <button
                onClick={() => handleBulkAction(BulkOperationType.DEACTIVATE)}
                disabled={selectedUsers.size === 0 || isProcessing}
                className="flex items-center gap-2 p-4 border rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <XCircle className="w-5 h-5 text-red-600" />
                <div className="text-left">
                  <p className="font-medium">Deactivate Users</p>
                  <p className="text-sm text-gray-600">Disable selected user accounts</p>
                </div>
              </button>

              <button
                onClick={() => handleBulkAction(BulkOperationType.PASSWORD_RESET)}
                disabled={selectedUsers.size === 0 || isProcessing}
                className="flex items-center gap-2 p-4 border rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-medium">Reset Passwords</p>
                  <p className="text-sm text-gray-600">Send password reset emails</p>
                </div>
              </button>

              <button
                onClick={() => handleBulkAction(BulkOperationType.MFA_ENABLE)}
                disabled={selectedUsers.size === 0 || isProcessing}
                className="flex items-center gap-2 p-4 border rounded-lg hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <AlertTriangle className="w-5 h-5 text-purple-600" />
                <div className="text-left">
                  <p className="font-medium">Enable MFA</p>
                  <p className="text-sm text-gray-600">Require multi-factor authentication</p>
                </div>
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Operations Tab */}
      {activeTab === 'operations' && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4">Operation History</h4>
          
          <div className="space-y-4">
            {operations.map(operation => (
              <div key={operation.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {getOperationIcon(operation.status)}
                    <div>
                      <p className="font-medium">{operation.type.replace('_', ' ').toUpperCase()}</p>
                      <p className="text-sm text-gray-600">
                        {operation.users.length} users • Started {operation.initiatedAt.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getOperationStatusColor(operation.status)}>
                      {operation.status}
                    </Badge>
                    <button
                      onClick={() => setShowOperationDetails(
                        showOperationDetails === operation.id ? null : operation.id
                      )}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {operation.status === BulkOperationStatus.IN_PROGRESS && (
                      <button
                        onClick={() => onCancelOperation(operation.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {operation.status === BulkOperationStatus.IN_PROGRESS && (
                  <div className="mb-2">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{operation.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${operation.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {showOperationDetails === operation.id && operation.results && (
                  <div className="mt-4 pt-4 border-t">
                    <h5 className="font-medium mb-2">Operation Results</h5>
                    <div className="max-h-40 overflow-y-auto">
                      {operation.results.map((result, index) => (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-2 rounded text-sm ${
                            result.status === 'success' 
                              ? 'bg-green-50 text-green-800' 
                              : 'bg-red-50 text-red-800'
                          }`}
                        >
                          <span>{result.userId}</span>
                          <span>{result.status === 'success' ? 'Success' : result.error}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {operations.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No bulk operations have been performed yet.</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}