import React, { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  EnhancedUser,
  MFAMethod 
} from '@/types/admin'
import { 
  Key, 
  RefreshCw, 
  Download, 
  Copy, 
  AlertTriangle, 
  Shield,
  Check,
  X,
  Eye,
  EyeOff
} from 'lucide-react'

interface MFARecoveryProps {
  user: EnhancedUser
  onGenerateBackupCodes: () => string[]
  onRevokeBackupCodes: () => void
  onDisableMFA: (method: MFAMethod) => void
  onResetMFA: () => void
}

interface BackupCodeState {
  codes: string[]
  isVisible: boolean
  isGenerating: boolean
  lastGenerated?: Date
  usedCodes: Set<string>
}

export const MFARecovery: React.FC<MFARecoveryProps> = ({
  user,
  onGenerateBackupCodes,
  onRevokeBackupCodes,
  onDisableMFA,
  onResetMFA
}) => {
  const [backupCodes, setBackupCodes] = useState<BackupCodeState>({
    codes: [],
    isVisible: false,
    isGenerating: false,
    usedCodes: new Set()
  })
  
  const [showConfirmDialog, setShowConfirmDialog] = useState<{
    type: 'disable' | 'reset' | 'revoke' | null
    method?: MFAMethod
  }>({ type: null })

  const enabledMethods = user.authentication.mfaMethods || []

  const generateNewBackupCodes = async () => {
    setBackupCodes(prev => ({ ...prev, isGenerating: true }))
    
    try {
      const newCodes = onGenerateBackupCodes()
      setBackupCodes(prev => ({
        ...prev,
        codes: newCodes,
        isGenerating: false,
        isVisible: true,
        lastGenerated: new Date(),
        usedCodes: new Set()
      }))
    } catch (error) {
      setBackupCodes(prev => ({ ...prev, isGenerating: false }))
    }
  }

  const downloadBackupCodes = () => {
    const content = [
      'Emirates PulseOps - Backup Recovery Codes',
      '==========================================',
      '',
      'IMPORTANT: Keep these codes secure and accessible.',
      'Each code can only be used once.',
      '',
      'Generated on: ' + new Date().toLocaleString(),
      '',
      ...backupCodes.codes.map((code, index) => `${index + 1}. ${code}`)
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `emirates-pulseops-backup-codes-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyToClipboard = () => {
    const content = backupCodes.codes.join('\n')
    navigator.clipboard.writeText(content)
  }

  const handleDisableMFA = (method: MFAMethod) => {
    setShowConfirmDialog({ type: 'disable', method })
  }

  const handleResetMFA = () => {
    setShowConfirmDialog({ type: 'reset' })
  }

  const handleRevokeBackupCodes = () => {
    setShowConfirmDialog({ type: 'revoke' })
  }

  const confirmAction = () => {
    switch (showConfirmDialog.type) {
      case 'disable':
        if (showConfirmDialog.method) {
          onDisableMFA(showConfirmDialog.method)
        }
        break
      case 'reset':
        onResetMFA()
        setBackupCodes({
          codes: [],
          isVisible: false,
          isGenerating: false,
          usedCodes: new Set()
        })
        break
      case 'revoke':
        onRevokeBackupCodes()
        setBackupCodes(prev => ({
          ...prev,
          codes: [],
          isVisible: false
        }))
        break
    }
    setShowConfirmDialog({ type: null })
  }

  const getMethodDisplayName = (method: MFAMethod): string => {
    const names = {
      [MFAMethod.TOTP]: 'Authenticator App',
      [MFAMethod.SMS]: 'SMS Text Message',
      [MFAMethod.EMAIL]: 'Email Verification',
      [MFAMethod.HARDWARE_TOKEN]: 'Hardware Security Key',
      [MFAMethod.BIOMETRIC]: 'Biometric Authentication'
    }
    return names[method] || method
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">MFA Recovery & Management</h3>
        <p className="text-gray-600">
          Manage your multi-factor authentication settings and recovery options.
        </p>
      </div>

      {/* Current MFA Status */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-green-600" />
          <h4 className="font-semibold">Current MFA Status</h4>
        </div>

        {enabledMethods.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-800">MFA Enabled</Badge>
              <span className="text-sm text-gray-600">
                {enabledMethods.length} method{enabledMethods.length > 1 ? 's' : ''} active
              </span>
            </div>

            <div className="space-y-2">
              {enabledMethods.map(method => (
                <div key={method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">{getMethodDisplayName(method)}</span>
                  <button
                    onClick={() => handleDisableMFA(method)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Disable
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t">
              <button
                onClick={handleResetMFA}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Reset All MFA Methods
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-3" />
            <p className="text-gray-600 mb-4">MFA is not currently enabled for your account.</p>
            <p className="text-sm text-orange-600">
              We strongly recommend enabling MFA to secure your account.
            </p>
          </div>
        )}
      </Card>

      {/* Backup Recovery Codes */}
      {enabledMethods.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Key className="w-6 h-6 text-orange-600" />
            <h4 className="font-semibold">Backup Recovery Codes</h4>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
            <p className="text-orange-800 text-sm">
              <strong>Important:</strong> Backup codes allow you to access your account if you lose 
              access to your primary MFA method. Keep them secure and accessible.
            </p>
          </div>

          {backupCodes.codes.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-100 text-green-800">
                    {backupCodes.codes.length} codes generated
                  </Badge>
                  {backupCodes.lastGenerated && (
                    <span className="text-sm text-gray-600">
                      Generated {backupCodes.lastGenerated.toLocaleDateString()}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setBackupCodes(prev => ({ ...prev, isVisible: !prev.isVisible }))}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                >
                  {backupCodes.isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {backupCodes.isVisible ? 'Hide' : 'Show'} Codes
                </button>
              </div>

              {backupCodes.isVisible && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 p-4 bg-gray-50 rounded-lg">
                    {backupCodes.codes.map((code, index) => (
                      <div
                        key={index}
                        className={`p-2 rounded font-mono text-sm text-center ${
                          backupCodes.usedCodes.has(code)
                            ? 'bg-gray-200 text-gray-500 line-through'
                            : 'bg-white border'
                        }`}
                      >
                        {code}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={downloadBackupCodes}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      <Copy className="w-4 h-4" />
                      Copy
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4 border-t">
                <button
                  onClick={generateNewBackupCodes}
                  disabled={backupCodes.isGenerating}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
                >
                  {backupCodes.isGenerating && <RefreshCw className="w-4 h-4 animate-spin" />}
                  Generate New Codes
                </button>
                <button
                  onClick={handleRevokeBackupCodes}
                  className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50"
                >
                  Revoke All Codes
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-600 mb-4">No backup codes generated yet.</p>
              <button
                onClick={generateNewBackupCodes}
                disabled={backupCodes.isGenerating}
                className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 mx-auto"
              >
                {backupCodes.isGenerating && <RefreshCw className="w-4 h-4 animate-spin" />}
                Generate Backup Codes
              </button>
            </div>
          )}
        </Card>
      )}

      {/* Recovery Instructions */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4">Recovery Instructions</h4>
        <div className="space-y-4 text-sm text-gray-600">
          <div>
            <h5 className="font-medium text-gray-900 mb-2">If you lose access to your MFA device:</h5>
            <ol className="list-decimal list-inside space-y-1 ml-4">
              <li>Use one of your backup recovery codes to sign in</li>
              <li>Go to MFA settings and set up a new authentication method</li>
              <li>Generate new backup codes (old ones will be invalidated)</li>
            </ol>
          </div>

          <div>
            <h5 className="font-medium text-gray-900 mb-2">If you lose your backup codes:</h5>
            <ol className="list-decimal list-inside space-y-1 ml-4">
              <li>Contact your system administrator</li>
              <li>Provide identity verification as required</li>
              <li>Administrator can temporarily disable MFA for account recovery</li>
            </ol>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-yellow-800">
              <strong>Security Tip:</strong> Store backup codes in a secure location separate from 
              your primary device. Consider using a password manager or secure physical storage.
            </p>
          </div>
        </div>
      </Card>

      {/* Confirmation Dialog */}
      {showConfirmDialog.type && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-md w-full mx-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h4 className="font-semibold">Confirm Action</h4>
              </div>

              <div className="text-gray-600">
                {showConfirmDialog.type === 'disable' && (
                  <p>
                    Are you sure you want to disable {showConfirmDialog.method && getMethodDisplayName(showConfirmDialog.method)}? 
                    This will reduce the security of your account.
                  </p>
                )}
                {showConfirmDialog.type === 'reset' && (
                  <p>
                    Are you sure you want to reset all MFA methods? This will disable all 
                    multi-factor authentication and revoke all backup codes.
                  </p>
                )}
                {showConfirmDialog.type === 'revoke' && (
                  <p>
                    Are you sure you want to revoke all backup codes? You will need to 
                    generate new codes if you want backup access.
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => setShowConfirmDialog({ type: null })}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAction}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Confirm
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}