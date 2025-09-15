import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MFAMethod, 
  EnhancedUser,
  AuthenticationInfo 
} from '@/types/admin'
import { 
  Shield, 
  Smartphone, 
  Mail, 
  Key, 
  Fingerprint,
  QrCode,
  Copy,
  Check,
  AlertTriangle,
  RefreshCw,
  Download
} from 'lucide-react'

interface MFASetupProps {
  user: EnhancedUser
  onMFAUpdate: (updates: Partial<AuthenticationInfo>) => void
  onGenerateBackupCodes: () => string[]
}

interface TOTPSetupData {
  secret: string
  qrCodeUrl: string
  backupCodes: string[]
}

export const MFASetup: React.FC<MFASetupProps> = ({
  user,
  onMFAUpdate,
  onGenerateBackupCodes
}) => {
  const [selectedMethod, setSelectedMethod] = useState<MFAMethod | null>(null)
  const [setupStep, setSetupStep] = useState<'select' | 'configure' | 'verify' | 'complete'>('select')
  const [totpSetup, setTotpSetup] = useState<TOTPSetupData | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const enabledMethods = user.authentication.mfaMethods || []

  const mfaMethodConfig = {
    [MFAMethod.TOTP]: {
      name: 'Authenticator App',
      description: 'Use an authenticator app like Google Authenticator or Authy',
      icon: <Smartphone className="w-6 h-6" />,
      color: 'bg-blue-100 text-blue-800',
      recommended: true
    },
    [MFAMethod.SMS]: {
      name: 'SMS Text Message',
      description: 'Receive verification codes via SMS',
      icon: <Mail className="w-6 h-6" />,
      color: 'bg-green-100 text-green-800',
      recommended: false
    },
    [MFAMethod.EMAIL]: {
      name: 'Email Verification',
      description: 'Receive verification codes via email',
      icon: <Mail className="w-6 h-6" />,
      color: 'bg-yellow-100 text-yellow-800',
      recommended: false
    },
    [MFAMethod.HARDWARE_TOKEN]: {
      name: 'Hardware Security Key',
      description: 'Use a physical security key (FIDO2/WebAuthn)',
      icon: <Key className="w-6 h-6" />,
      color: 'bg-purple-100 text-purple-800',
      recommended: true
    },
    [MFAMethod.BIOMETRIC]: {
      name: 'Biometric Authentication',
      description: 'Use fingerprint or face recognition',
      icon: <Fingerprint className="w-6 h-6" />,
      color: 'bg-indigo-100 text-indigo-800',
      recommended: false
    }
  }

  const handleMethodSelect = (method: MFAMethod) => {
    setSelectedMethod(method)
    setSetupStep('configure')
    setError(null)

    if (method === MFAMethod.TOTP) {
      generateTOTPSetup()
    }
  }

  const generateTOTPSetup = async () => {
    setIsLoading(true)
    try {
      // In a real implementation, this would call your backend API
      const secret = generateTOTPSecret()
      const qrCodeUrl = generateQRCodeUrl(secret, user.personalInfo.email)
      
      setTotpSetup({
        secret,
        qrCodeUrl,
        backupCodes: []
      })
    } catch (err) {
      setError('Failed to generate TOTP setup. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const generateTOTPSecret = (): string => {
    // Generate a base32 secret for TOTP
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let secret = ''
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return secret
  }

  const generateQRCodeUrl = (secret: string, email: string): string => {
    const issuer = 'Emirates PulseOps'
    const label = `${issuer}:${email}`
    return `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`
  }

  const handleVerifyTOTP = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('Please enter a valid 6-digit code')
      return
    }

    setIsLoading(true)
    try {
      // In a real implementation, verify the TOTP code with your backend
      const isValid = await verifyTOTPCode(verificationCode, totpSetup?.secret || '')
      
      if (isValid) {
        const newBackupCodes = onGenerateBackupCodes()
        setBackupCodes(newBackupCodes)
        
        onMFAUpdate({
          mfaEnabled: true,
          mfaMethods: [...enabledMethods, MFAMethod.TOTP]
        })
        
        setSetupStep('complete')
      } else {
        setError('Invalid verification code. Please try again.')
      }
    } catch (err) {
      setError('Verification failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const verifyTOTPCode = async (code: string, secret: string): Promise<boolean> => {
    // Mock verification - in real implementation, use a proper TOTP library
    return code === '123456' // Mock valid code for demo
  }

  const handleSMSSetup = async () => {
    if (!phoneNumber) {
      setError('Please enter a valid phone number')
      return
    }

    setIsLoading(true)
    try {
      // Send SMS verification code
      await sendSMSVerificationCode(phoneNumber)
      setSetupStep('verify')
    } catch (err) {
      setError('Failed to send SMS. Please check your phone number.')
    } finally {
      setIsLoading(false)
    }
  }

  const sendSMSVerificationCode = async (phone: string): Promise<void> => {
    // Mock SMS sending
    console.log(`Sending SMS to ${phone}`)
  }

  const handleDisableMFA = (method: MFAMethod) => {
    const updatedMethods = enabledMethods.filter(m => m !== method)
    onMFAUpdate({
      mfaEnabled: updatedMethods.length > 0,
      mfaMethods: updatedMethods
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const downloadBackupCodes = () => {
    const content = backupCodes.join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'emirates-pulseops-backup-codes.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (setupStep === 'select') {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Multi-Factor Authentication</h3>
          <p className="text-gray-600">
            Add an extra layer of security to your account by enabling multi-factor authentication.
          </p>
        </div>

        {/* Currently Enabled Methods */}
        {enabledMethods.length > 0 && (
          <Card className="p-6">
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-600" />
              Enabled Methods
            </h4>
            <div className="space-y-3">
              {enabledMethods.map(method => (
                <div key={method} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {mfaMethodConfig[method].icon}
                    <div>
                      <p className="font-medium">{mfaMethodConfig[method].name}</p>
                      <p className="text-sm text-gray-600">{mfaMethodConfig[method].description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                    <button
                      onClick={() => handleDisableMFA(method)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Disable
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Available Methods */}
        <Card className="p-6">
          <h4 className="font-semibold mb-4">Add New Method</h4>
          <div className="grid gap-4">
            {Object.entries(mfaMethodConfig).map(([method, config]) => {
              const isEnabled = enabledMethods.includes(method as MFAMethod)
              
              return (
                <div
                  key={method}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    isEnabled 
                      ? 'bg-gray-50 border-gray-200 cursor-not-allowed' 
                      : 'hover:bg-blue-50 border-gray-200 hover:border-blue-300'
                  }`}
                  onClick={() => !isEnabled && handleMethodSelect(method as MFAMethod)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {config.icon}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{config.name}</p>
                          {config.recommended && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">Recommended</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{config.description}</p>
                      </div>
                    </div>
                    {isEnabled ? (
                      <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                    ) : (
                      <div className="text-blue-600">Set up →</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    )
  }

  if (setupStep === 'configure') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSetupStep('select')}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back
          </button>
          <h3 className="text-xl font-bold text-gray-900">
            Set up {selectedMethod && mfaMethodConfig[selectedMethod].name}
          </h3>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {selectedMethod === MFAMethod.TOTP && totpSetup && (
          <Card className="p-6">
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-2">Step 1: Install an Authenticator App</h4>
                <p className="text-gray-600 mb-4">
                  Download and install an authenticator app like Google Authenticator, Authy, or Microsoft Authenticator.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Step 2: Scan QR Code</h4>
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-1">
                    <div className="bg-white p-4 border rounded-lg inline-block">
                      <QrCode className="w-48 h-48 text-gray-400" />
                      {/* In a real implementation, use a QR code library to generate the actual QR code */}
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-600 mb-4">
                      Can't scan the QR code? Enter this secret key manually:
                    </p>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                      <code className="flex-1 font-mono text-sm">{totpSetup.secret}</code>
                      <button
                        onClick={() => copyToClipboard(totpSetup.secret)}
                        className="p-2 text-gray-600 hover:text-gray-800"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Step 3: Enter Verification Code</h4>
                <p className="text-gray-600 mb-4">
                  Enter the 6-digit code from your authenticator app:
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-32 p-2 border rounded-lg text-center font-mono text-lg"
                    maxLength={6}
                  />
                  <button
                    onClick={handleVerifyTOTP}
                    disabled={isLoading || verificationCode.length !== 6}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                    Verify
                  </button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {selectedMethod === MFAMethod.SMS && (
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Enter Your Phone Number</h4>
                <p className="text-gray-600 mb-4">
                  We'll send verification codes to this number when you sign in.
                </p>
              </div>
              
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="flex-1 p-2 border rounded-lg"
                />
                <button
                  onClick={handleSMSSetup}
                  disabled={isLoading || !phoneNumber}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  Send Code
                </button>
              </div>
            </div>
          </Card>
        )}
      </div>
    )
  }

  if (setupStep === 'complete') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">MFA Setup Complete!</h3>
          <p className="text-gray-600">
            {selectedMethod && mfaMethodConfig[selectedMethod].name} has been successfully enabled for your account.
          </p>
        </div>

        {backupCodes.length > 0 && (
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Key className="w-5 h-5 text-orange-600" />
              <h4 className="font-semibold">Backup Recovery Codes</h4>
            </div>
            
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
              <p className="text-orange-800 text-sm">
                <strong>Important:</strong> Save these backup codes in a secure location. 
                You can use them to access your account if you lose your authenticator device.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {backupCodes.map((code, index) => (
                <div key={index} className="p-2 bg-gray-50 rounded font-mono text-sm text-center">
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
                Download Codes
              </button>
              <button
                onClick={() => copyToClipboard(backupCodes.join('\n'))}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Copy className="w-4 h-4" />
                Copy to Clipboard
              </button>
            </div>
          </Card>
        )}

        <div className="flex justify-center">
          <button
            onClick={() => setSetupStep('select')}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Continue to MFA Settings
          </button>
        </div>
      </div>
    )
  }

  return null
}