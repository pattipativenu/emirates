import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { 
  MFAMethod, 
  EnhancedUser 
} from '@/types/admin'
import { 
  Shield, 
  Smartphone, 
  Mail, 
  Key, 
  Fingerprint,
  RefreshCw,
  AlertTriangle,
  Clock,
  ArrowLeft
} from 'lucide-react'

interface MFAVerificationProps {
  user: EnhancedUser
  availableMethods: MFAMethod[]
  onVerificationSuccess: (method: MFAMethod, code: string) => void
  onVerificationFailure: (error: string) => void
  onBackupCodeUsed: (code: string) => void
  onCancel?: () => void
  maxAttempts?: number
}

interface VerificationState {
  selectedMethod: MFAMethod | null
  code: string
  isLoading: boolean
  error: string | null
  attempts: number
  timeRemaining: number
  canResend: boolean
  showBackupCodes: boolean
}

export const MFAVerification: React.FC<MFAVerificationProps> = ({
  user,
  availableMethods,
  onVerificationSuccess,
  onVerificationFailure,
  onBackupCodeUsed,
  onCancel,
  maxAttempts = 3
}) => {
  const [state, setState] = useState<VerificationState>({
    selectedMethod: availableMethods[0] || null,
    code: '',
    isLoading: false,
    error: null,
    attempts: 0,
    timeRemaining: 0,
    canResend: true,
    showBackupCodes: false
  })

  const methodConfig = {
    [MFAMethod.TOTP]: {
      name: 'Authenticator App',
      description: 'Enter the 6-digit code from your authenticator app',
      icon: <Smartphone className="w-6 h-6" />,
      placeholder: '000000',
      maxLength: 6,
      canResend: false,
      autoSubmit: true
    },
    [MFAMethod.SMS]: {
      name: 'SMS Text Message',
      description: 'Enter the code sent to your phone',
      icon: <Mail className="w-6 h-6" />,
      placeholder: '000000',
      maxLength: 6,
      canResend: true,
      autoSubmit: false
    },
    [MFAMethod.EMAIL]: {
      name: 'Email Verification',
      description: 'Enter the code sent to your email',
      icon: <Mail className="w-6 h-6" />,
      placeholder: '000000',
      maxLength: 6,
      canResend: true,
      autoSubmit: false
    },
    [MFAMethod.HARDWARE_TOKEN]: {
      name: 'Security Key',
      description: 'Insert and activate your security key',
      icon: <Key className="w-6 h-6" />,
      placeholder: '',
      maxLength: 0,
      canResend: false,
      autoSubmit: true
    },
    [MFAMethod.BIOMETRIC]: {
      name: 'Biometric',
      description: 'Use your fingerprint or face recognition',
      icon: <Fingerprint className="w-6 h-6" />,
      placeholder: '',
      maxLength: 0,
      canResend: false,
      autoSubmit: true
    }
  }

  // Auto-submit when code is complete for TOTP
  useEffect(() => {
    if (state.selectedMethod === MFAMethod.TOTP && 
        state.code.length === 6 && 
        !state.isLoading) {
      handleVerification()
    }
  }, [state.code, state.selectedMethod])

  // Countdown timer for resend functionality
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (state.timeRemaining > 0) {
      interval = setInterval(() => {
        setState(prev => ({
          ...prev,
          timeRemaining: prev.timeRemaining - 1,
          canResend: prev.timeRemaining <= 1
        }))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [state.timeRemaining])

  const handleMethodChange = (method: MFAMethod) => {
    setState(prev => ({
      ...prev,
      selectedMethod: method,
      code: '',
      error: null,
      attempts: 0
    }))

    // Auto-send code for SMS/Email methods
    if (method === MFAMethod.SMS || method === MFAMethod.EMAIL) {
      sendVerificationCode(method)
    }
  }

  const sendVerificationCode = async (method: MFAMethod) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // In a real implementation, call your backend API
      await mockSendCode(method)
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        timeRemaining: 60, // 60 seconds cooldown
        canResend: false
      }))
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to send verification code. Please try again.'
      }))
    }
  }

  const mockSendCode = async (method: MFAMethod): Promise<void> => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(resolve, 1000)
    })
  }

  const handleVerification = async () => {
    if (!state.selectedMethod) return

    if (state.attempts >= maxAttempts) {
      onVerificationFailure('Maximum verification attempts exceeded. Please try again later.')
      return
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // In a real implementation, verify with your backend
      const isValid = await verifyCode(state.selectedMethod, state.code)
      
      if (isValid) {
        onVerificationSuccess(state.selectedMethod, state.code)
      } else {
        const newAttempts = state.attempts + 1
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: `Invalid verification code. ${maxAttempts - newAttempts} attempts remaining.`,
          attempts: newAttempts,
          code: ''
        }))

        if (newAttempts >= maxAttempts) {
          onVerificationFailure('Maximum verification attempts exceeded.')
        }
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Verification failed. Please try again.'
      }))
    }
  }

  const verifyCode = async (method: MFAMethod, code: string): Promise<boolean> => {
    // Mock verification - in real implementation, call your backend
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock: accept '123456' as valid code
        resolve(code === '123456')
      }, 1000)
    })
  }

  const handleBackupCode = async () => {
    if (state.code.length < 8) {
      setState(prev => ({ ...prev, error: 'Backup codes are typically 8-10 characters long.' }))
      return
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // Verify backup code
      const isValid = await verifyBackupCode(state.code)
      
      if (isValid) {
        onBackupCodeUsed(state.code)
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Invalid backup code. Please check and try again.',
          code: ''
        }))
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to verify backup code. Please try again.'
      }))
    }
  }

  const verifyBackupCode = async (code: string): Promise<boolean> => {
    // Mock backup code verification
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(code === 'BACKUP123')
      }, 1000)
    })
  }

  const handleHardwareToken = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // In a real implementation, use WebAuthn API
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array(32),
          rp: { name: 'Emirates PulseOps' },
          user: {
            id: new TextEncoder().encode(user.id),
            name: user.personalInfo.email,
            displayName: `${user.personalInfo.firstName} ${user.personalInfo.lastName}`
          },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          timeout: 60000,
          attestation: 'direct'
        }
      })

      if (credential) {
        onVerificationSuccess(MFAMethod.HARDWARE_TOKEN, 'hardware-token-verified')
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Hardware token verification failed. Please try again.'
      }))
    }
  }

  const handleBiometric = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // Mock biometric authentication
      await new Promise(resolve => setTimeout(resolve, 2000))
      onVerificationSuccess(MFAMethod.BIOMETRIC, 'biometric-verified')
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Biometric verification failed. Please try again.'
      }))
    }
  }

  if (state.showBackupCodes) {
    return (
      <Card className="p-6 max-w-md mx-auto">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setState(prev => ({ ...prev, showBackupCodes: false, code: '', error: null }))}
              className="text-blue-600 hover:text-blue-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-semibold">Use Backup Code</h3>
          </div>

          <p className="text-gray-600 text-sm">
            Enter one of your backup recovery codes to access your account.
          </p>

          {state.error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <p className="text-red-800 text-sm">{state.error}</p>
            </div>
          )}

          <div className="space-y-3">
            <input
              type="text"
              value={state.code}
              onChange={(e) => setState(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
              placeholder="BACKUP-CODE-123"
              className="w-full p-3 border rounded-lg font-mono text-center"
              disabled={state.isLoading}
            />

            <button
              onClick={handleBackupCode}
              disabled={state.isLoading || state.code.length < 8}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {state.isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
              Verify Backup Code
            </button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold mb-1">Two-Factor Authentication</h3>
          <p className="text-gray-600 text-sm">
            Please verify your identity to continue
          </p>
        </div>

        {/* Method Selection */}
        {availableMethods.length > 1 && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Verification Method</label>
            <div className="grid gap-2">
              {availableMethods.map(method => (
                <button
                  key={method}
                  onClick={() => handleMethodChange(method)}
                  className={`p-3 border rounded-lg text-left flex items-center gap-3 transition-colors ${
                    state.selectedMethod === method
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {methodConfig[method].icon}
                  <span className="font-medium">{methodConfig[method].name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error Display */}
        {state.error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <p className="text-red-800 text-sm">{state.error}</p>
          </div>
        )}

        {/* Verification Input */}
        {state.selectedMethod && (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-3">
                {methodConfig[state.selectedMethod].description}
              </p>

              {/* Code Input for TOTP, SMS, Email */}
              {[MFAMethod.TOTP, MFAMethod.SMS, MFAMethod.EMAIL].includes(state.selectedMethod) && (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={state.code}
                    onChange={(e) => setState(prev => ({ 
                      ...prev, 
                      code: e.target.value.replace(/\D/g, '').slice(0, state.selectedMethod ? methodConfig[state.selectedMethod].maxLength : 6)
                    }))}
                    placeholder={methodConfig[state.selectedMethod].placeholder}
                    className="w-full p-3 border rounded-lg text-center font-mono text-lg"
                    maxLength={methodConfig[state.selectedMethod].maxLength}
                    disabled={state.isLoading}
                    autoFocus
                  />

                  {state.selectedMethod !== MFAMethod.TOTP && (
                    <button
                      onClick={handleVerification}
                      disabled={state.isLoading || state.code.length !== methodConfig[state.selectedMethod].maxLength}
                      className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {state.isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                      Verify Code
                    </button>
                  )}

                  {/* Resend Code */}
                  {methodConfig[state.selectedMethod].canResend && (
                    <div className="text-center">
                      {state.canResend ? (
                        <button
                          onClick={() => sendVerificationCode(state.selectedMethod!)}
                          disabled={state.isLoading}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Resend Code
                        </button>
                      ) : (
                        <div className="flex items-center justify-center gap-1 text-gray-500 text-sm">
                          <Clock className="w-4 h-4" />
                          Resend in {state.timeRemaining}s
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Hardware Token */}
              {state.selectedMethod === MFAMethod.HARDWARE_TOKEN && (
                <button
                  onClick={handleHardwareToken}
                  disabled={state.isLoading}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {state.isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  Activate Security Key
                </button>
              )}

              {/* Biometric */}
              {state.selectedMethod === MFAMethod.BIOMETRIC && (
                <button
                  onClick={handleBiometric}
                  disabled={state.isLoading}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {state.isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  Use Biometric Authentication
                </button>
              )}
            </div>
          </div>
        )}

        {/* Alternative Options */}
        <div className="space-y-2 pt-4 border-t">
          <button
            onClick={() => setState(prev => ({ ...prev, showBackupCodes: true, code: '', error: null }))}
            className="w-full text-center text-blue-600 hover:text-blue-800 text-sm"
          >
            Use backup recovery code
          </button>

          {onCancel && (
            <button
              onClick={onCancel}
              className="w-full text-center text-gray-600 hover:text-gray-800 text-sm"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Attempts Warning */}
        {state.attempts > 0 && (
          <div className="text-center text-sm text-orange-600">
            {maxAttempts - state.attempts} attempts remaining
          </div>
        )}
      </div>
    </Card>
  )
}