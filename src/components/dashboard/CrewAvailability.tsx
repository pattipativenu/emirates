import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

interface Airport {
  code: string
  name: string
  city: string
}

interface Region {
  name: string
  airports: Airport[]
}

interface CrewData {
  airport: string
  available: number
  onDuty: number
  rest: number
  total: number
  availablePercentage: number
  onDutyPercentage: number
  restPercentage: number
  forecast: {
    day: string
    available: number
    onDuty: number
    rest: number
  }[]
}

export function CrewAvailability() {
  const [selectedRegion, setSelectedRegion] = useState('United States')
  const [isExpanded, setIsExpanded] = useState(false)
  const [showRegionDropdown, setShowRegionDropdown] = useState(false)

  const regions: Region[] = [
    {
      name: 'United States',
      airports: [
        { code: 'JFK', name: 'John F. Kennedy International', city: 'New York' },
        { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles' },
        { code: 'SFO', name: 'San Francisco International', city: 'San Francisco' },
        { code: 'ORD', name: "O'Hare International", city: 'Chicago' },
        { code: 'BOS', name: 'Logan International', city: 'Boston' },
        { code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas' },
        { code: 'IAH', name: 'George Bush Intercontinental', city: 'Houston' },
        { code: 'MIA', name: 'Miami International', city: 'Miami' },
        { code: 'MCO', name: 'Orlando International', city: 'Orlando' },
        { code: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle' },
        { code: 'IAD', name: 'Washington Dulles International', city: 'Washington, D.C.' },
        { code: 'EWR', name: 'Newark Liberty International', city: 'Newark' }
      ]
    },
    {
      name: 'United Kingdom',
      airports: [
        { code: 'LHR', name: 'Heathrow', city: 'London' },
        { code: 'LGW', name: 'Gatwick', city: 'London' },
        { code: 'STN', name: 'Stansted', city: 'London' },
        { code: 'MAN', name: 'Manchester', city: 'Manchester' },
        { code: 'BHX', name: 'Birmingham', city: 'Birmingham' },
        { code: 'GLA', name: 'Glasgow', city: 'Glasgow' },
        { code: 'NCL', name: 'Newcastle', city: 'Newcastle' },
        { code: 'EDI', name: 'Edinburgh', city: 'Edinburgh' }
      ]
    },
    {
      name: 'India',
      airports: [
        { code: 'DEL', name: 'Indira Gandhi International', city: 'Delhi' },
        { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai' },
        { code: 'BLR', name: 'Kempegowda International', city: 'Bengaluru' },
        { code: 'MAA', name: 'Chennai International', city: 'Chennai' },
        { code: 'HYD', name: 'Rajiv Gandhi International', city: 'Hyderabad' },
        { code: 'COK', name: 'Cochin International', city: 'Kochi' },
        { code: 'CCU', name: 'Netaji Subhas Chandra Bose International', city: 'Kolkata' },
        { code: 'AMD', name: 'Sardar Vallabhbhai Patel International', city: 'Ahmedabad' },
        { code: 'TRV', name: 'Trivandrum International', city: 'Thiruvananthapuram' }
      ]
    },
    {
      name: 'Australia',
      airports: [
        { code: 'SYD', name: 'Kingsford Smith', city: 'Sydney' },
        { code: 'MEL', name: 'Melbourne', city: 'Melbourne' },
        { code: 'BNE', name: 'Brisbane', city: 'Brisbane' },
        { code: 'PER', name: 'Perth', city: 'Perth' },
        { code: 'ADL', name: 'Adelaide', city: 'Adelaide' }
      ]
    },
    {
      name: 'Germany',
      airports: [
        { code: 'FRA', name: 'Frankfurt am Main', city: 'Frankfurt' },
        { code: 'MUC', name: 'Munich', city: 'Munich' },
        { code: 'DUS', name: 'Düsseldorf', city: 'Düsseldorf' },
        { code: 'HAM', name: 'Hamburg', city: 'Hamburg' }
      ]
    },
    {
      name: 'Italy',
      airports: [
        { code: 'FCO', name: 'Leonardo da Vinci–Fiumicino', city: 'Rome' },
        { code: 'MXP', name: 'Malpensa', city: 'Milan' },
        { code: 'VCE', name: 'Marco Polo', city: 'Venice' },
        { code: 'BLQ', name: 'Guglielmo Marconi', city: 'Bologna' }
      ]
    },
    {
      name: 'Saudi Arabia',
      airports: [
        { code: 'RUH', name: 'King Khalid International', city: 'Riyadh' },
        { code: 'JED', name: 'King Abdulaziz International', city: 'Jeddah' },
        { code: 'MED', name: 'Prince Mohammad Bin Abdulaziz', city: 'Medina' },
        { code: 'DMM', name: 'King Fahd International', city: 'Dammam' }
      ]
    },
    {
      name: 'South Africa',
      airports: [
        { code: 'JNB', name: 'O.R. Tambo International', city: 'Johannesburg' },
        { code: 'CPT', name: 'Cape Town International', city: 'Cape Town' },
        { code: 'DUR', name: 'King Shaka International', city: 'Durban' }
      ]
    },
    {
      name: 'China',
      airports: [
        { code: 'PEK', name: 'Beijing Capital International', city: 'Beijing' },
        { code: 'PVG', name: 'Shanghai Pudong International', city: 'Shanghai' },
        { code: 'CAN', name: 'Guangzhou Baiyun International', city: 'Guangzhou' },
        { code: 'SZX', name: 'Shenzhen Bao\'an International', city: 'Shenzhen' },
        { code: 'HGH', name: 'Hangzhou Xiaoshan International', city: 'Hangzhou' }
      ]
    }
  ]

  // Generate realistic crew data
  const generateCrewData = (airports: Airport[]): CrewData[] => {
    return airports.map(airport => {
      const total = Math.floor(Math.random() * 200) + 100 // 100-300 crew members
      const available = Math.floor(total * (0.4 + Math.random() * 0.3)) // 40-70%
      const onDuty = Math.floor(total * (0.2 + Math.random() * 0.2)) // 20-40%
      const rest = total - available - onDuty

      const forecast = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
        const dayTotal = total + Math.floor((Math.random() - 0.5) * 20)
        const dayAvailable = Math.floor(dayTotal * (0.4 + Math.random() * 0.3))
        const dayOnDuty = Math.floor(dayTotal * (0.2 + Math.random() * 0.2))
        const dayRest = dayTotal - dayAvailable - dayOnDuty
        return {
          day,
          available: dayAvailable,
          onDuty: dayOnDuty,
          rest: dayRest
        }
      })

      return {
        airport: airport.code,
        available,
        onDuty,
        rest,
        total,
        availablePercentage: Math.round((available / total) * 100),
        onDutyPercentage: Math.round((onDuty / total) * 100),
        restPercentage: Math.round((rest / total) * 100),
        forecast
      }
    })
  }

  const [crewData, setCrewData] = useState<CrewData[]>([])

  useEffect(() => {
    const currentRegion = regions.find(r => r.name === selectedRegion)
    if (currentRegion) {
      setCrewData(generateCrewData(currentRegion.airports))
    }
  }, [selectedRegion])

  const currentRegion = regions.find(r => r.name === selectedRegion)
  const displayedAirports = isExpanded ? currentRegion?.airports || [] : (currentRegion?.airports.slice(0, 3) || [])
  const displayedCrewData = crewData.filter(data => 
    displayedAirports.some(airport => airport.code === data.airport)
  )



  const getStatusBgColor = (status: 'available' | 'onDuty' | 'rest') => {
    switch (status) {
      case 'available': return 'bg-green-50 border-green-200'
      case 'onDuty': return 'bg-orange-50 border-orange-200'
      case 'rest': return 'bg-red-50 border-red-200'
      default: return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Crew Availability</h2>
          <p className="text-sm text-gray-600">{selectedRegion} • Next 7 Days</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* Regions Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRegionDropdown(!showRegionDropdown)}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              <span>Regions</span>
              <svg className={`w-4 h-4 transition-transform ${showRegionDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {/* Region Dropdown */}
            {showRegionDropdown && (
              <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-48">
                <div className="p-2">
                  {regions.map((region) => (
                    <button
                      key={region.name}
                      onClick={() => {
                        setSelectedRegion(region.name)
                        setShowRegionDropdown(false)
                        setIsExpanded(false)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 transition-colors ${
                        selectedRegion === region.name ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                      }`}
                    >
                      {region.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <Link 
            to="/crew-hub" 
            className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors flex items-center space-x-1"
          >
            <span>View All</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>



      {/* Airport Crew Data */}
      <div className="space-y-4">
        {displayedCrewData.map((data) => {
          const airport = currentRegion?.airports.find(a => a.code === data.airport)
          return (
            <div key={data.airport} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              {/* Airport Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{data.airport}</h3>
                  <p className="text-sm text-gray-600">{airport?.city}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">{data.total}</div>
                  <div className="text-xs text-gray-500">Total Crew</div>
                </div>
              </div>

              {/* Status Boxes */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className={`p-3 rounded-lg border ${getStatusBgColor('available')}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Available</span>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="text-xl font-bold text-gray-900">{data.availablePercentage}%</div>
                  <div className="text-xs text-gray-600">{data.available} crew</div>
                </div>

                <div className={`p-3 rounded-lg border ${getStatusBgColor('onDuty')}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">On Duty</span>
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  </div>
                  <div className="text-xl font-bold text-gray-900">{data.onDutyPercentage}%</div>
                  <div className="text-xs text-gray-600">{data.onDuty} crew</div>
                </div>

                <div className={`p-3 rounded-lg border ${getStatusBgColor('rest')}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Rest</span>
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  </div>
                  <div className="text-xl font-bold text-gray-900">{data.restPercentage}%</div>
                  <div className="text-xs text-gray-600">{data.rest} crew</div>
                </div>
              </div>

              {/* 7-Day Forecast */}
              <div className="border-t border-gray-100 pt-3">
                <h4 className="text-sm font-medium text-gray-700 mb-2">7-Day Forecast</h4>
                <div className="grid grid-cols-7 gap-2">
                  {data.forecast.map((day, index) => (
                    <div key={index} className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{day.day}</div>
                      <div className="space-y-1">
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full flex">
                            <div 
                              className="bg-green-500" 
                              style={{ width: `${(day.available / (day.available + day.onDuty + day.rest)) * 100}%` }}
                            ></div>
                            <div 
                              className="bg-orange-500" 
                              style={{ width: `${(day.onDuty / (day.available + day.onDuty + day.rest)) * 100}%` }}
                            ></div>
                            <div 
                              className="bg-red-500" 
                              style={{ width: `${(day.rest / (day.available + day.onDuty + day.rest)) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-600">
                          {Math.round((day.available / (day.available + day.onDuty + day.rest)) * 100)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Expand/Collapse Button */}
      {currentRegion && currentRegion.airports.length > 3 && (
        <div className="mt-4 text-center">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center space-x-1 mx-auto"
          >
            <span>{isExpanded ? 'Show Less' : `Show ${currentRegion.airports.length - 3} More Airports`}</span>
            <svg 
              className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}