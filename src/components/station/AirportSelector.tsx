import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, MapPin, Search } from 'lucide-react'
import { AIRPORTS, Airport } from '@/data/airportData'

interface AirportSelectorProps {
  selectedAirport: Airport
  onAirportChange: (airport: Airport) => void
}

export const AirportSelector: React.FC<AirportSelectorProps> = ({
  selectedAirport,
  onAirportChange
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [buttonRect, setButtonRect] = useState<DOMRect | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Filter airports based on search term
  const filteredAirports = AIRPORTS.filter(airport =>
    airport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.country.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Group filtered airports by country
  const groupedAirports = filteredAirports.reduce((acc, airport) => {
    if (!acc[airport.country]) {
      acc[airport.country] = []
    }
    acc[airport.country].push(airport)
    return acc
  }, {} as Record<string, Airport[]>)

  // Status styling helpers
  const getStatusColor = (status: Airport['status']) => {
    switch (status) {
      case 'operational': return 'bg-green-500'
      case 'maintenance': return 'bg-yellow-500'
      case 'disrupted': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusText = (status: Airport['status']) => {
    switch (status) {
      case 'operational': return 'Operational'
      case 'maintenance': return 'Maintenance'
      case 'disrupted': return 'Disrupted'
      default: return 'Unknown'
    }
  }

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      
      // Check if click is outside both button and dropdown
      if (
        buttonRef.current && 
        !buttonRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false)
        setSearchTerm('')
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchRef.current) {
      setTimeout(() => {
        searchRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (buttonRef.current) {
      setButtonRect(buttonRef.current.getBoundingClientRect())
    }
    setIsOpen(!isOpen)
    setSearchTerm('')
  }

  const handleAirportSelect = (airport: Airport, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    console.log('Airport selected:', airport.code, airport.name) // Debug log
    onAirportChange(airport)
    setIsOpen(false)
    setSearchTerm('')
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleButtonClick}
        className="flex items-center space-x-3 px-4 py-2.5 bg-white border border-gray-300 rounded-2xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm min-w-0"
        aria-label="Select airport"
        type="button"
      >
        <div className="flex items-center space-x-2 min-w-0">
          <div className={`w-2.5 h-2.5 ${getStatusColor(selectedAirport.status)} rounded-full flex-shrink-0`}></div>
          <span className="font-medium text-gray-900 flex-shrink-0">{selectedAirport.code}</span>
          <span className="text-sm text-gray-600 truncate">- {selectedAirport.name}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && buttonRect && createPortal(
        <div 
          ref={dropdownRef}
          className="fixed w-[480px] bg-white border border-gray-200 rounded-2xl shadow-xl z-[999999]"
          style={{
            top: buttonRect.bottom + 8,
            left: Math.max(8, buttonRect.left - 100),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Header */}
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search airports, cities, or countries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Airport List */}
          <div className="max-h-80 overflow-y-auto">
            {Object.keys(groupedAirports).length > 0 ? (
              Object.entries(groupedAirports).map(([country, airports]) => (
                <div key={country} className="p-2">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 rounded-lg mb-2">
                    {country} ({airports[0].region})
                  </div>
                  {airports.map((airport) => (
                    <button
                      key={airport.code}
                      type="button"
                      onClick={(e) => handleAirportSelect(airport, e)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors duration-150 cursor-pointer ${
                        selectedAirport.code === airport.code ? 'bg-blue-50 border border-blue-200' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className={`w-3 h-3 ${getStatusColor(airport.status)} rounded-full flex-shrink-0`}></div>
                        <div className="text-left min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {airport.code} - {airport.name}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate">{airport.city}, {airport.country}</span>
                            <span>•</span>
                            <span>{airport.timezone}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-3">
                        <div className={`text-xs px-2 py-1 rounded-full font-medium ${
                          airport.status === 'operational' ? 'bg-green-100 text-green-800' :
                          airport.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {getStatusText(airport.status)}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {Object.keys(airport.gatesPerTerminal).length} terminals
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p>No airports found matching "{searchTerm}"</p>
                <p className="text-xs mt-1">Try searching for airport codes, cities, or countries</p>
              </div>
            )}
          </div>

          {/* Footer with total count */}
          <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <div className="text-xs text-gray-500 text-center">
              {searchTerm ? 
                `${filteredAirports.length} airports found` : 
                `${AIRPORTS.length} airports available across ${Object.keys(groupedAirports).length} countries`
              }
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}