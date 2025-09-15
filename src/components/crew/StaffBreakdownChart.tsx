import React from 'react'

interface Props {
  crewTotal: number
}

const STAFF_ROLES = [
  { role: 'Pilots', availableRatio: 0.25, totalRatio: 0.3, color: 'bg-blue-500' },
  { role: 'Co-Pilots', availableRatio: 0.2, totalRatio: 0.25, color: 'bg-indigo-500' },
  { role: 'Ground Staff', availableRatio: 0.3, totalRatio: 0.35, color: 'bg-green-500' },
  { role: 'Maintenance Staff', availableRatio: 0.15, totalRatio: 0.2, color: 'bg-orange-500' },
  { role: 'First Engineers', availableRatio: 0.08, totalRatio: 0.12, color: 'bg-purple-500' },
  { role: 'Cabin Crew', availableRatio: 0.4, totalRatio: 0.45, color: 'bg-pink-500' }
] as const

const getAvailabilityColor = (percentage: number) => 
  percentage >= 80 ? 'text-green-600' : percentage >= 60 ? 'text-yellow-600' : 'text-red-600'

const StaffBar = React.memo<{ 
  role: string; 
  available: number; 
  total: number; 
  color: string; 
  maxTotal: number 
}>(({ role, available, total, color, maxTotal }) => {
  const availabilityPercentage = Math.round((available / total) * 100)
  const barWidth = (total / maxTotal) * 100
  const availableWidth = (available / total) * 100

  return (
    <div className="flex items-center space-x-4">
      <div className="w-24 text-sm font-medium text-gray-700 text-right">{role}</div>
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-1">
          <div className="text-xs text-gray-600">{available}/{total} available</div>
          <div className={`text-xs font-medium ${getAvailabilityColor(availabilityPercentage)}`}>
            {availabilityPercentage}%
          </div>
        </div>
        <div className="relative">
          <div className="h-6 bg-gray-200 rounded-lg overflow-hidden" style={{ width: `${barWidth}%` }}>
            <div className={`h-full ${color} transition-all duration-500 ease-out`} style={{ width: `${availableWidth}%` }} />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-medium text-white drop-shadow">{available}</span>
          </div>
        </div>
      </div>
    </div>
  )
})

export const StaffBreakdownChart = React.memo<Props>(({ crewTotal }) => {
  const staffData = STAFF_ROLES.map(({ role, availableRatio, totalRatio, color }) => ({
    role,
    available: Math.floor(crewTotal * availableRatio),
    total: Math.floor(crewTotal * totalRatio),
    color
  }))

  const maxTotal = Math.max(...staffData.map(s => s.total))

  return (
    <div className="mb-4">
      <h5 className="text-sm font-medium text-gray-700 mb-4">Staff Availability by Role</h5>
      <div className="space-y-4">
        {staffData.map(staff => (
          <StaffBar key={staff.role} {...staff} maxTotal={maxTotal} />
        ))}
      </div>
    </div>
  )
})

StaffBreakdownChart.displayName = 'StaffBreakdownChart'