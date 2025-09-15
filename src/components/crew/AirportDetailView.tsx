import React, { useState, useEffect } from 'react'
import { type AirportData, CrewSupabaseService } from '@/services/crewSupabaseService'
import { StaffBreakdownChart } from './StaffBreakdownChart'
import { CrewStatusSummary } from './CrewStatusSummary'
import { PassengerFlowChart } from './PassengerFlowChart'

interface Props {
  selectedRegion: string
  onBack: () => void
}

const REGIONAL_DATA = {
  Germany: { airports: ['FRA - Frankfurt', 'MUC - Munich', 'DUS - Düsseldorf', 'HAM - Hamburg', 'TXL - Berlin'], flag: '🇩🇪' },
  Australia: { airports: ['SYD - Sydney', 'MEL - Melbourne', 'BNE - Brisbane', 'PER - Perth', 'ADL - Adelaide'], flag: '🇦🇺' },
  India: { airports: ['BOM - Mumbai', 'DEL - Delhi', 'BLR - Bangalore', 'MAA - Chennai', 'CCU - Kolkata'], flag: '🇮🇳' },
  'United Kingdom': { airports: ['LHR - London Heathrow', 'LGW - London Gatwick', 'MAN - Manchester', 'EDI - Edinburgh', 'GLA - Glasgow'], flag: '🇬🇧' },
  'United States': { airports: ['JFK - New York', 'LAX - Los Angeles', 'ORD - Chicago', 'MIA - Miami', 'SFO - San Francisco'], flag: '🇺🇸' },
  UAE: { airports: ['DXB - Dubai', 'AUH - Abu Dhabi', 'SHJ - Sharjah', 'AAN - Al Ain', 'DWC - Al Maktoum'], flag: '🇦🇪' },
  Singapore: { airports: ['SIN - Singapore Changi', 'XSP - Seletar', 'QPG - Paya Lebar'], flag: '🇸🇬' },
  'South Africa': { airports: ['JNB - Johannesburg', 'CPT - Cape Town', 'DUR - Durban', 'PLZ - Port Elizabeth', 'BFN - Bloemfontein'], flag: '🇿🇦' }
} as const

const LoadingSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 3 }, (_, i) => (
      <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-gray-300 rounded w-24" />
          <div className="h-8 bg-gray-300 rounded w-16" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }, (_, j) => <div key={j} className="h-20 bg-gray-300 rounded" />)}
        </div>
      </div>
    ))}
  </div>
)

const EmptyState = ({ region }: { region: string }) => (
  <div className="text-center py-8">
    <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
    <h3 className="text-lg font-medium text-gray-900 mb-2">No airport data found</h3>
    <p className="text-gray-500">Unable to load airport data for {region}</p>
  </div>
)

const Header = React.memo<{ region: string; flag?: string; onBack: () => void }>(({ region, flag, onBack }) => (
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center space-x-3">
      <button onClick={onBack} className="text-gray-400 hover:text-gray-600 transition-colors">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div>
        <h3 className="text-lg font-semibold text-gray-900">{flag} {region} Airport Operations</h3>
        <p className="text-sm text-gray-600">Crew availability and passenger flow</p>
      </div>
    </div>
    <div className="flex items-center space-x-4 text-sm text-gray-600">
      {[
        { color: 'bg-green-500', label: 'Available' },
        { color: 'bg-orange-500', label: 'On Duty' },
        { color: 'bg-red-500', label: 'Rest' }
      ].map(({ color, label }) => (
        <div key={label} className="flex items-center space-x-2">
          <div className={`w-3 h-3 ${color} rounded-full`} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  </div>
))

const AirportCard = React.memo<{ airport: AirportData; regionInfo?: typeof REGIONAL_DATA[keyof typeof REGIONAL_DATA] }>(({ airport, regionInfo }) => (
  <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-3">
        <div className={`w-3 h-3 rounded-full ${airport.status === 'busy' ? 'bg-red-500' : airport.status === 'normal' ? 'bg-yellow-500' : 'bg-green-500'
          }`} />
        <div>
          <h4 className="font-semibold text-gray-900">{airport.code}</h4>
          <p className="text-sm text-gray-600">{airport.city}</p>
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold text-gray-900">{airport.crewTotal}</div>
        <div className="text-xs text-gray-500">Total Crew</div>
      </div>
    </div>

    {regionInfo && (
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-700 mb-2">Regional Airports</h5>
        <div className="grid grid-cols-2 gap-2">
          {regionInfo.airports.map((name, i) => (
            <div key={i} className="flex items-center space-x-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${name.includes(airport.code) ? 'bg-blue-500' : 'bg-gray-300'}`} />
              <span className={name.includes(airport.code) ? 'text-blue-700 font-medium' : 'text-gray-600'}>{name}</span>
            </div>
          ))}
        </div>
      </div>
    )}

    <StaffBreakdownChart crewTotal={airport.crewTotal} />
    <CrewStatusSummary airport={airport} />
    <PassengerFlowChart airport={airport} />

    <div className="border-t border-gray-100 pt-3">
      <div className="flex items-center space-x-4 text-sm">
        {[
          { color: 'bg-green-500', label: 'On Time', value: airport.flightStatus.onTime },
          { color: 'bg-yellow-500', label: 'Delayed', value: airport.flightStatus.delayed },
          { color: 'bg-red-500', label: 'Cancelled', value: airport.flightStatus.cancelled }
        ].map(({ color, label, value }) => (
          <div key={label} className="flex items-center space-x-1">
            <div className={`w-2 h-2 ${color} rounded-full`} />
            <span className="text-gray-600">{label}: {value}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
))

export const AirportDetailView = React.memo<Props>(({ selectedRegion, onBack }) => {
  const [airportData, setAirportData] = useState<AirportData[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!selectedRegion) return

    setLoading(true)
    CrewSupabaseService.getRegionAirportData(selectedRegion)
      .then(setAirportData)
      .catch(err => {
        console.error('Error loading airport data:', err)
        setAirportData([])
      })
      .finally(() => setLoading(false))
  }, [selectedRegion])

  const regionInfo = REGIONAL_DATA[selectedRegion as keyof typeof REGIONAL_DATA]

  return (
    <div>
      <Header region={selectedRegion} flag={regionInfo?.flag} onBack={onBack} />
      {loading ? (
        <LoadingSkeleton />
      ) : airportData.length === 0 ? (
        <EmptyState region={selectedRegion} />
      ) : (
        <div className="space-y-4">
          {airportData.map(airport => (
            <AirportCard key={airport.code} airport={airport} regionInfo={regionInfo} />
          ))}
        </div>
      )}
    </div>
  )
})

AirportDetailView.displayName = 'AirportDetailView'