import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface RegionSelectorProps {
  regions: string[]
  selectedRegion: string | null
  onRegionChange: (region: string | null) => void
  loading?: boolean
}

// Regional flags and icons
const REGION_INFO = {
  'Germany': { flag: '🇩🇪', color: 'text-blue-600' },
  'Australia': { flag: '🇦🇺', color: 'text-green-600' },
  'India': { flag: '🇮🇳', color: 'text-orange-600' },
  'United Kingdom': { flag: '🇬🇧', color: 'text-purple-600' },
  'United States': { flag: '🇺🇸', color: 'text-red-600' },
  'UAE': { flag: '🇦🇪', color: 'text-indigo-600' },
  'Singapore': { flag: '🇸🇬', color: 'text-pink-600' },
  'South Africa': { flag: '🇿🇦', color: 'text-yellow-600' }
}

export function RegionSelector({
  regions,
  selectedRegion,
  onRegionChange,
  loading = false
}: RegionSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleRegionSelect = (region: string | null) => {
    onRegionChange(region)
    setIsOpen(false)
  }

  if (loading) {
    return (
      <div className="relative">
        <div className="w-48 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 animate-pulse">
          <div className="h-5 bg-gray-300 rounded"></div>
        </div>
      </div>
    )
  }

  const getRegionDisplay = (region: string | null) => {
    if (!region) return { text: 'All Regions', color: 'text-gray-700' }
    const info = REGION_INFO[region as keyof typeof REGION_INFO]
    return {
      text: region,
      color: info?.color || 'text-gray-700'
    }
  }

  const selectedDisplay = getRegionDisplay(selectedRegion)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-64 px-4 py-2 text-left bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
      >
        <span className={`text-sm font-medium ${selectedDisplay.color}`}>
          {selectedDisplay.text}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto">
          <div className="py-1">
            <button
              onClick={() => handleRegionSelect(null)}
              className={`w-full px-4 py-3 text-left text-sm hover:bg-gray-50 transition-colors ${
                selectedRegion === null ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
              }`}
            >
              All Regions
            </button>
            {regions.map((region) => {
              const regionDisplay = getRegionDisplay(region)
              return (
                <button
                  key={region}
                  onClick={() => handleRegionSelect(region)}
                  className={`w-full px-4 py-3 text-left text-sm hover:bg-gray-50 transition-colors ${
                    selectedRegion === region ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                  }`}
                >
                  <span className={regionDisplay.color}>{region}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}