import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MFASetup } from '../MFASetup'
import { 
  EnhancedUser, 
  MFAMethod, 
  AirlineRoleName, 
  AccessLevel,
  AuthenticationInfo 
} from '@/types/admin'

// Mock user data
const createMockUser = (mfaMethods: MFAMethod[] = []): EnhancedUser => ({
  id: 'user-1',
  personalInfo: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@emirates.com',
    employeeId: 'EK001'
  },
  authentication: {
    mfaEnabled: mfaMethods.length > 0,
    mfaMethods,
    lastLogin: new Date(),
    passwordLastChanged: new Date(),
    failedLoginAttempts: 0,
    accountLocked: false,
    passwordHash: 'hash'
  },
  authorization: {
    primaryRole: {
      id: 'role-1',
      name: AirlineRoleName.OPERATIONS_MANAGER,
      displayName: 'Operations Manager',
      description: 'Manages operations',
      permissions: [],
      accessLevel: AccessLevel.REGIONAL,
      restrictions: [],
      hierarchy: 8,
      canDelegate: true,
      maxDelegationLevel: 3
    },
    additionalRoles: [],
    permissions: [],
    accessScope: {
      level: AccessLevel.REGIONAL,
      regions: ['Middle East'],
      stations: [],
      departments: []
    },
    temporaryAccess: [],
    effectivePermissions: []
  },
  activity: {
    sessionHistory: [],
    recentActions: [],
    loginLocations: [],
    lastActivity: new Date(),
    totalSessions: 0,
    averageSessionDuration: 0
  },
  compliance: {
    trainingCompletions: [],
    certifications: [],
    complianceStatus: 'compliant' as any,
    requiredTraining: []
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  status: 'active' as any
})

const mockHandlers = {
  onMFAUpdate: jest.fn(),
  onGenerateBackupCodes: jest.fn(() => ['CODE1', 'CODE2', 'CODE3'])
}

describe('MFASetup', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders MFA setup interface for user without MFA', () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    expect(screen.getByText('Multi-Factor Authentication')).toBeInTheDocument()
    expect(screen.getByText('Add an extra layer of security to your account')).toBeInTheDocument()
    expect(screen.getByText('Add New Method')).toBeInTheDocument()
  })

  it('displays enabled MFA methods', () => {
    const user = createMockUser([MFAMethod.TOTP])
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    expect(screen.getByText('Enabled Methods')).toBeInTheDocument()
    expect(screen.getByText('Authenticator App')).toBeInTheDocument()
    expect(screen.getByText('Enabled')).toBeInTheDocument()
  })

  it('shows all available MFA methods', () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    expect(screen.getByText('Authenticator App')).toBeInTheDocument()
    expect(screen.getByText('SMS Text Message')).toBeInTheDocument()
    expect(screen.getByText('Email Verification')).toBeInTheDocument()
    expect(screen.getByText('Hardware Security Key')).toBeInTheDocument()
    expect(screen.getByText('Biometric Authentication')).toBeInTheDocument()
  })

  it('shows recommended badges for secure methods', () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    const recommendedBadges = screen.getAllByText('Recommended')
    expect(recommendedBadges.length).toBeGreaterThan(0)
  })

  it('handles TOTP setup flow', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Click on Authenticator App
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      expect(screen.getByText('Step 1: Install an Authenticator App')).toBeInTheDocument()
      expect(screen.getByText('Step 2: Scan QR Code')).toBeInTheDocument()
      expect(screen.getByText('Step 3: Enter Verification Code')).toBeInTheDocument()
    })
  })

  it('validates TOTP verification code input', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Navigate to TOTP setup
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      const codeInput = screen.getByPlaceholderText('000000')
      const verifyButton = screen.getByText('Verify')

      // Button should be disabled initially
      expect(verifyButton).toBeDisabled()

      // Enter partial code
      fireEvent.change(codeInput, { target: { value: '123' } })
      expect(verifyButton).toBeDisabled()

      // Enter full code
      fireEvent.change(codeInput, { target: { value: '123456' } })
      expect(verifyButton).not.toBeDisabled()
    })
  })

  it('handles SMS setup flow', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Click on SMS option
    const smsOption = screen.getByText('SMS Text Message').closest('div')
    fireEvent.click(smsOption!)

    await waitFor(() => {
      expect(screen.getByText('Enter Your Phone Number')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('+1 (555) 123-4567')).toBeInTheDocument()
    })
  })

  it('validates phone number input for SMS', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Navigate to SMS setup
    const smsOption = screen.getByText('SMS Text Message').closest('div')
    fireEvent.click(smsOption!)

    await waitFor(() => {
      const phoneInput = screen.getByPlaceholderText('+1 (555) 123-4567')
      const sendButton = screen.getByText('Send Code')

      // Button should be disabled initially
      expect(sendButton).toBeDisabled()

      // Enter phone number
      fireEvent.change(phoneInput, { target: { value: '+1234567890' } })
      expect(sendButton).not.toBeDisabled()
    })
  })

  it('shows completion screen after successful setup', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Navigate to TOTP setup
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      const codeInput = screen.getByPlaceholderText('000000')
      const verifyButton = screen.getByText('Verify')

      // Enter valid code (mocked as '123456')
      fireEvent.change(codeInput, { target: { value: '123456' } })
      fireEvent.click(verifyButton)
    })

    await waitFor(() => {
      expect(screen.getByText('MFA Setup Complete!')).toBeInTheDocument()
      expect(screen.getByText('Backup Recovery Codes')).toBeInTheDocument()
    })
  })

  it('displays backup codes after successful setup', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Navigate to TOTP setup and complete it
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      const codeInput = screen.getByPlaceholderText('000000')
      fireEvent.change(codeInput, { target: { value: '123456' } })
    })

    await waitFor(() => {
      expect(screen.getByText('CODE1')).toBeInTheDocument()
      expect(screen.getByText('CODE2')).toBeInTheDocument()
      expect(screen.getByText('CODE3')).toBeInTheDocument()
    })
  })

  it('provides backup code download functionality', async () => {
    const user = createMockUser()
    
    // Mock URL.createObjectURL
    global.URL.createObjectURL = jest.fn(() => 'mock-url')
    global.URL.revokeObjectURL = jest.fn()
    
    // Mock document.createElement
    const mockAnchor = {
      href: '',
      download: '',
      click: jest.fn()
    }
    jest.spyOn(document, 'createElement').mockReturnValue(mockAnchor as any)
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Complete TOTP setup
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      const codeInput = screen.getByPlaceholderText('000000')
      fireEvent.change(codeInput, { target: { value: '123456' } })
    })

    await waitFor(() => {
      const downloadButton = screen.getByText('Download Codes')
      fireEvent.click(downloadButton)
      
      expect(mockAnchor.click).toHaveBeenCalled()
    })
  })

  it('handles MFA method disabling', () => {
    const user = createMockUser([MFAMethod.TOTP])
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    const disableButton = screen.getByText('Disable')
    fireEvent.click(disableButton)

    expect(mockHandlers.onMFAUpdate).toHaveBeenCalledWith({
      mfaEnabled: false,
      mfaMethods: []
    })
  })

  it('prevents setup of already enabled methods', () => {
    const user = createMockUser([MFAMethod.TOTP])
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Find the TOTP method in available methods section
    const availableMethods = screen.getByText('Add New Method').closest('div')
    const totpInAvailable = availableMethods?.querySelector('div:has-text("Authenticator App")')
    
    // Should show as enabled, not clickable
    expect(screen.getAllByText('Enabled')).toHaveLength(2) // One in enabled section, one in available section
  })

  it('shows error messages for failed verification', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Navigate to TOTP setup
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      const codeInput = screen.getByPlaceholderText('000000')
      const verifyButton = screen.getByText('Verify')

      // Enter invalid code
      fireEvent.change(codeInput, { target: { value: '000000' } })
      fireEvent.click(verifyButton)
    })

    await waitFor(() => {
      expect(screen.getByText(/Invalid verification code/)).toBeInTheDocument()
    })
  })

  it('allows navigation back to method selection', async () => {
    const user = createMockUser()
    
    render(
      <MFASetup
        user={user}
        {...mockHandlers}
      />
    )

    // Navigate to TOTP setup
    const totpOption = screen.getByText('Authenticator App').closest('div')
    fireEvent.click(totpOption!)

    await waitFor(() => {
      const backButton = screen.getByText('← Back')
      fireEvent.click(backButton)
    })

    await waitFor(() => {
      expect(screen.getByText('Add New Method')).toBeInTheDocument()
    })
  })
})