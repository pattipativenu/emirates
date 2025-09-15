import React from 'react'
import { type RegionSummary } from '@/services/crewSupabaseService'
import { RegionalOverview } from './RegionalOverview'
import { AirportDetailView } from './AirportDetailView'

interface Props {
  summaries: RegionSummary[]
  selectedRegion?: string
  onRegionSelect: (region: string | null) => void
  loading?: boolean
}

export const RegionalSummary = React.memo<Props>(({ summaries, selectedRegion, onRegionSelect, loading }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    {selectedRegion?.trim() ? (
      <AirportDetailView selectedRegion={selectedRegion} onBack={() => onRegionSelect(null)} />
    ) : (
      <>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Regional Summary</h3>
        <RegionalOverview summaries={summaries} onRegionSelect={onRegionSelect} loading={loading} />
      </>
    )}
  </div>
))

RegionalSummary.displayName = 'RegionalSummary'