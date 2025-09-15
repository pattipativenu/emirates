import React from 'react'
import { type AirportData } from '@/services/crewSupabaseService'

interface Props {
  airport: AirportData
}

const STATUS_TYPES = [
  { key: 'crewAvailable', label: 'Available', color: 'green' },
  { key: 'crewOnDuty', label: 'On Duty', color: 'orange' },
  { key: 'crewRest', label: 'Rest', color: 'red' }
] as const

const StatusCard = React.memo<{ 
  label: string; 
  color: string; 
  value: number; 
  total: number 
}>(({ label, color, value, total }) => (
  <div className={`p-3 rounded-lg border bg-${color}-50 border-${color}-200`}>
    <div className="flex items-center justify-between mb-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className={`w-2 h-2 bg-${color}-500 rounded-full`} />
    </div>
    <div className="text-xl font-bold text-gray-900">{Math.round((value / total) * 100)}%</div>
    <div className="text-xs text-gray-600">{value} crew</div>
  </div>
))

export const CrewStatusSummary = React.memo<Props>(({ airport }) => (
  <div className="mb-4">
    <h5 className="text-sm font-medium text-gray-700 mb-2">Overall Crew Status</h5>
    <div className="grid grid-cols-3 gap-3">
      {STATUS_TYPES.map(({ key, label, color }) => (
        <StatusCard 
          key={key} 
          label={label} 
          color={color} 
          value={airport[key]} 
          total={airport.crewTotal} 
        />
      ))}
    </div>
  </div>
))

CrewStatusSummary.displayName = 'CrewStatusSummary'