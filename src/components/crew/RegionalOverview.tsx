import React from 'react'
import { type RegionSummary } from '@/services/crewSupabaseService'

interface Props {
  summaries: RegionSummary[]
  onRegionSelect: (region: string) => void
  loading?: boolean
}

const statusColors = {
  available: 'text-green-600 bg-green-100',
  onDuty: 'text-blue-600 bg-blue-100',
  resting: 'text-yellow-600 bg-yellow-100',
  unavailable: 'text-red-600 bg-red-100'
} as const

const getColor = (value: number, thresholds: [number, number] = [60, 80]) => 
  value >= thresholds[1] ? 'text-green-600' : value >= thresholds[0] ? 'text-yellow-600' : 'text-red-600'

const LoadingSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: 3 }, (_, i) => (
      <div key={i} className="animate-pulse space-y-2">
        <div className="h-4 bg-gray-300 rounded" />
        <div className="h-8 bg-gray-300 rounded" />
        <div className="space-y-1">
          {Array.from({ length: 3 }, (_, j) => <div key={j} className="h-3 bg-gray-300 rounded" />)}
        </div>
      </div>
    ))}
  </div>
)

const EmptyState = () => (
  <div className="text-center py-8">
    <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
    <p className="text-gray-500">No regional data available</p>
  </div>
)

const RegionCard = React.memo<{ summary: RegionSummary; onSelect: (region: string) => void }>(({ summary, onSelect }) => {
  const { region, totalCrew, availableCrew, onDutyCrew, restingCrew, averageWellness, averageFatigue } = summary
  const crewData = [
    { label: 'Available', value: availableCrew, status: 'available' as const },
    { label: 'On Duty', value: onDutyCrew, status: 'onDuty' as const },
    { label: 'Resting', value: restingCrew, status: 'resting' as const }
  ]

  return (
    <div
      onClick={() => onSelect(region)}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 cursor-pointer group"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{region}</h4>
        <div className="text-2xl font-bold text-gray-900">{totalCrew}</div>
      </div>

      <div className="space-y-3">
        {crewData.map(({ label, value, status }) => (
          <div key={label} className="flex items-center justify-between">
            <span className="text-sm text-gray-600">{label}</span>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>{value}</span>
              <span className="text-sm text-gray-500">{Math.round((value / totalCrew) * 100)}%</span>
            </div>
          </div>
        ))}

        <div className="pt-3 border-t border-gray-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Avg Wellness</span>
            <span className={`text-sm font-medium ${getColor(averageWellness)}`}>{averageWellness}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Avg Fatigue</span>
            <span className={`text-sm font-medium ${getColor(averageFatigue, [30, 60])}`}>{averageFatigue}%</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center text-sm text-blue-600 group-hover:text-blue-700">
        <span>View Details</span>
        <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  )
})

export const RegionalOverview = React.memo<Props>(({ summaries, onRegionSelect, loading }) => {
  if (loading) return <LoadingSkeleton />
  if (summaries.length === 0) return <EmptyState />

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {summaries.map(summary => (
        <RegionCard key={summary.region} summary={summary} onSelect={onRegionSelect} />
      ))}
    </div>
  )
})

RegionalOverview.displayName = 'RegionalOverview'