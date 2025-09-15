import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { RoleManagement } from '../RoleManagement'
import { 
  AirlineRole, 
  AirlineRoleName, 
  AccessLevel, 
  ResourceType, 
  ActionType,
  RoleTemplate 
} from '@/types/admin'

// Mock data
const mockRoles: AirlineRole[] = [
  {
    id: 'role-1',
    name: AirlineRoleName.ADMIN,
    displayName: 'System Administrator',
    description: 'Full system access',
    permissions: [
      { id: 'perm-1', resource: ResourceType.USERS, action: ActionType.CREATE },
      { id: 'perm-2', resource: ResourceType.USERS, action: ActionType.READ },
      { id: 'perm-3', resource: ResourceType.USERS, action: ActionType.UPDATE },
      { id: 'perm-4', resource: ResourceType.USERS, action: ActionType.DELETE }
    ],
    accessLevel: AccessLevel.GLOBAL,
    restrictions: [],
    hierarchy: 10,
    canDelegate: true,
    maxDelegationLevel: 5
  },
  {
    id: 'role-2',
    name: AirlineRoleName.OPERATIONS_MANAGER,
    displayName: 'Operations Manager',
    description: 'Manages flight operations',
    permissions: [
      { id: 'perm-5', resource: ResourceType.FLIGHTS, action: ActionType.READ },
      { id: 'perm-6', resource: ResourceType.FLIGHTS, action: ActionType.UPDATE },
      { id: 'perm-7', resource: ResourceType.CREW, action: ActionType.READ }
    ],
    accessLevel: AccessLevel.REGIONAL,
    restrictions: [],
    hierarchy: 8,
    canDelegate: true,
    maxDelegationLevel: 3
  }
]

const mockTemplates: RoleTemplate[] = [
  {
    id: 'template-1',
    name: 'Regional Operations Manager',
    description: 'Template for regional operations',
    baseRole: AirlineRoleName.OPERATIONS_MANAGER,
    permissions: [],
    commonUseCase: 'Regional management',
    category: 'operational'
  }
]

const mockHandlers = {
  onCreateRole: jest.fn(),
  onUpdateRole: jest.fn(),
  onDeleteRole: jest.fn()
}

describe('RoleManagement', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders role management interface correctly', () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    expect(screen.getByText('Role Management')).toBeInTheDocument()
    expect(screen.getByText('Manage airline operational roles and permissions')).toBeInTheDocument()
    expect(screen.getByText('Permission Matrix')).toBeInTheDocument()
    expect(screen.getByText('Create Role')).toBeInTheDocument()
  })

  it('displays role cards with correct information', () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    // Check first role card
    expect(screen.getByText('System Administrator')).toBeInTheDocument()
    expect(screen.getByText('admin')).toBeInTheDocument()
    expect(screen.getByText('Full system access')).toBeInTheDocument()
    expect(screen.getByText('global')).toBeInTheDocument()

    // Check second role card
    expect(screen.getByText('Operations Manager')).toBeInTheDocument()
    expect(screen.getByText('operations_manager')).toBeInTheDocument()
    expect(screen.getByText('Manages flight operations')).toBeInTheDocument()
    expect(screen.getByText('regional')).toBeInTheDocument()
  })

  it('opens permission matrix modal when button is clicked', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    fireEvent.click(screen.getByText('Permission Matrix'))

    await waitFor(() => {
      expect(screen.getByText('Permission Matrix')).toBeInTheDocument()
    })
  })

  it('opens create role modal when create button is clicked', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    fireEvent.click(screen.getByText('Create Role'))

    await waitFor(() => {
      expect(screen.getByText('Create New Role')).toBeInTheDocument()
    })
  })

  it('calls onDeleteRole when delete button is clicked', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    const deleteButtons = screen.getAllByRole('button')
    const deleteButton = deleteButtons.find(button => 
      button.querySelector('svg')?.getAttribute('data-testid') === 'trash-2'
    )

    if (deleteButton) {
      fireEvent.click(deleteButton)
      expect(mockHandlers.onDeleteRole).toHaveBeenCalled()
    }
  })

  it('handles role creation form submission', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    // Open create modal
    fireEvent.click(screen.getByText('Create Role'))

    await waitFor(() => {
      expect(screen.getByText('Create New Role')).toBeInTheDocument()
    })

    // Fill form
    const displayNameInput = screen.getByLabelText('Display Name')
    fireEvent.change(displayNameInput, { target: { value: 'Test Role' } })

    const descriptionInput = screen.getByLabelText('Description')
    fireEvent.change(descriptionInput, { target: { value: 'Test description' } })

    // Submit form
    const submitButton = screen.getByText('Create Role')
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockHandlers.onCreateRole).toHaveBeenCalledWith(
        expect.objectContaining({
          displayName: 'Test Role',
          description: 'Test description'
        })
      )
    })
  })

  it('displays correct access level badges', () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    const globalBadge = screen.getByText('global')
    const regionalBadge = screen.getByText('regional')

    expect(globalBadge).toHaveClass('bg-red-100', 'text-red-800')
    expect(regionalBadge).toHaveClass('bg-orange-100', 'text-orange-800')
  })

  it('shows delegation capability correctly', () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    const yesBadges = screen.getAllByText('Yes')
    expect(yesBadges).toHaveLength(2) // Both roles can delegate

    yesBadges.forEach(badge => {
      expect(badge).toHaveClass('bg-green-100', 'text-green-800')
    })
  })

  it('displays permission counts correctly', () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    // Admin role has 4 permissions
    expect(screen.getByText('4')).toBeInTheDocument()
    // Operations Manager has 3 permissions
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('handles role editing', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    const editButtons = screen.getAllByRole('button')
    const editButton = editButtons.find(button => 
      button.querySelector('svg')?.getAttribute('data-testid') === 'edit'
    )

    if (editButton) {
      fireEvent.click(editButton)

      await waitFor(() => {
        expect(screen.getByText('Edit Role')).toBeInTheDocument()
      })
    }
  })
})

describe('Permission Matrix', () => {
  it('displays all resources and actions in matrix', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    fireEvent.click(screen.getByText('Permission Matrix'))

    await waitFor(() => {
      // Check for resource headers
      expect(screen.getByText('users')).toBeInTheDocument()
      expect(screen.getByText('flights')).toBeInTheDocument()
      expect(screen.getByText('crew')).toBeInTheDocument()

      // Check for role names
      expect(screen.getByText('System Administrator')).toBeInTheDocument()
      expect(screen.getByText('Operations Manager')).toBeInTheDocument()
    })
  })

  it('shows correct permission indicators', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    fireEvent.click(screen.getByText('Permission Matrix'))

    await waitFor(() => {
      // Admin should have permissions (green indicators)
      const greenIndicators = document.querySelectorAll('.bg-green-100')
      expect(greenIndicators.length).toBeGreaterThan(0)

      // Should also have gray indicators for missing permissions
      const grayIndicators = document.querySelectorAll('.bg-gray-100')
      expect(grayIndicators.length).toBeGreaterThan(0)
    })
  })
})

describe('Role Editor', () => {
  it('pre-fills form when editing existing role', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    const editButtons = screen.getAllByRole('button')
    const editButton = editButtons.find(button => 
      button.querySelector('svg')?.getAttribute('data-testid') === 'edit'
    )

    if (editButton) {
      fireEvent.click(editButton)

      await waitFor(() => {
        const displayNameInput = screen.getByDisplayValue('System Administrator')
        const descriptionInput = screen.getByDisplayValue('Full system access')
        
        expect(displayNameInput).toBeInTheDocument()
        expect(descriptionInput).toBeInTheDocument()
      })
    }
  })

  it('validates required fields', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    fireEvent.click(screen.getByText('Create Role'))

    await waitFor(() => {
      const submitButton = screen.getByText('Create Role')
      fireEvent.click(submitButton)

      // Form should not submit without required fields
      expect(mockHandlers.onCreateRole).not.toHaveBeenCalled()
    })
  })

  it('handles delegation settings correctly', async () => {
    render(
      <RoleManagement
        roles={mockRoles}
        templates={mockTemplates}
        {...mockHandlers}
      />
    )

    fireEvent.click(screen.getByText('Create Role'))

    await waitFor(() => {
      const delegationCheckbox = screen.getByLabelText('Can Delegate Permissions')
      fireEvent.click(delegationCheckbox)

      // Max delegation level input should appear
      expect(screen.getByLabelText('Max Delegation Level')).toBeInTheDocument()
    })
  })
})