import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Airport } from '@/data/airportData'

interface Gate {
  id: string
  status: 'Available' | 'Occupied' | 'Delayed' | 'Maintenance'
  terminal: string
  flight?: string
  aircraft?: string
  nextDeparture?: string
}

interface GateUtilizationProps {
  selectedAirport: Airport
}

export const GateUtilization = React.memo(({ selectedAirport }: GateUtilizationProps) => {
  const [gates, setGates] = useState<{ [key: string]: Gate[] }>({})
  const [hoveredGate, setHoveredGate] = useState<Gate | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const relativeX = e.clientX - containerRect.left
    const relativeY = e.clientY - containerRect.top
    
    // Smart positioning: tooltip appears to the right and slightly above cursor
    // If too close to right edge, show on left side
    const tooltipWidth = 200 // estimated tooltip width
    const tooltipHeight = 80 // estimated tooltip height
    
    let x = relativeX + 15 // 15px to the right of cursor
    let y = relativeY - 10 // 10px above cursor
    
    // Adjust if tooltip would go off the right edge
    if (x + tooltipWidth > containerRect.width) {
      x = relativeX - tooltipWidth - 15 // Show on left side
    }
    
    // Adjust if tooltip would go off the top edge
    if (y < 0) {
      y = relativeY + 25 // Show below cursor
    }
    
    // Adjust if tooltip would go off the bottom edge
    if (y + tooltipHeight > containerRect.height) {
      y = relativeY - tooltipHeight - 15 // Show above cursor
    }
    
    setTooltipPosition({ x, y })
  }, [])

  useEffect(() => {
    const generateGateData = () => {
      const statuses: Gate['status'][] = ['Available', 'Occupied', 'Delayed', 'Maintenance']
      const flights = ['EK001', 'EK045', 'EK128', 'EK203', 'EK456', 'EK789', 'EK234', 'EK567', 'EK890']
      const aircraft = ['A380', 'B777', 'B787', 'A350', 'A330', 'B737']
      
      const newGates: { [key: string]: Gate[] } = {}
      
      // Use the selected airport's terminal and gate configuration with strict 15-gate limit
      Object.entries(selectedAirport.gatesPerTerminal).forEach(([terminal, gateCount]) => {
        // Enforce maximum 15 gates per terminal
        const maxGates = Math.min(gateCount, 15)
        
        newGates[terminal] = Array.from({ length: maxGates }, (_, i) => {
          const gateNumber = i + 1
          const statusIndex = Math.floor(Math.random() * statuses.length)
          const status = statuses[statusIndex]
          
          return {
            id: `${gateNumber}`, // Simple gate number (1, 2, 3, etc.)
            status,
            terminal,
            flight: status === 'Occupied' ? flights[Math.floor(Math.random() * flights.length)] : undefined,
            aircraft: status === 'Occupied' ? aircraft[Math.floor(Math.random() * aircraft.length)] : undefined,
            nextDeparture: status === 'Occupied' ? `${Math.floor(Math.random() * 12) + 1}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}` : undefined
          }
        })
      })
      
      return newGates
    }

    const gateData = generateGateData()
    
    // Debug: Log gate counts to ensure 15-gate limit
    console.log('Gate Utilization - Airport:', selectedAirport.code)
    Object.entries(gateData).forEach(([terminal, gates]) => {
      console.log(`Terminal ${terminal}: ${gates.length} gates (max 15)`)
    })
    
    setGates(gateData)
    
    // Update every 1 hour as requested
    const interval = setInterval(() => {
      const newGateData = generateGateData()
      setGates(newGateData)
    }, 3600000) // 1 hour = 3600000ms
    
    return () => clearInterval(interval)
  }, [selectedAirport])

  const getGateColor = useCallback((status: Gate['status']) => {
    const colorMap = {
      'Available': 'bg-green-500 hover:bg-green-600',
      'Occupied': 'bg-blue-500 hover:bg-blue-600',
      'Delayed': 'bg-red-500 hover:bg-red-600',
      'Maintenance': 'bg-yellow-500 hover:bg-yellow-600'
    }
    return colorMap[status] || 'bg-gray-500 hover:bg-gray-600'
  }, [])

  const getStatusIcon = useCallback((status: Gate['status']) => {
    const iconMap = {
      'Available': '✓',
      'Occupied': '✈',
      'Delayed': '⚠',
      'Maintenance': '🔧'
    }
    return iconMap[status] || '?'
  }, [])

  return (
    <div 
      ref={containerRef}
      className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Gate Utilization</h3>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-600 font-medium">Live Updates</span>
        </div>
      </div>
      
      <div className="space-y-4">
        {Object.entries(gates).map(([terminal, terminalGates]) => (
          <div key={terminal} className="space-y-2">
            <div className="flex items-center space-x-4">
              <div className="w-20 text-sm font-semibold text-gray-700">Terminal {terminal}</div>
              <div className="flex-1">
                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${terminalGates.length}, minmax(0, 1fr))` }}>
                  {terminalGates.map((gate) => (
                    <div
                      key={gate.id}
                      className={`h-8 ${getGateColor(gate.status)} rounded-lg flex items-center justify-center text-xs font-bold text-white cursor-pointer transition-all duration-200 hover:scale-110 hover:shadow-lg relative group`}
                      onMouseEnter={() => setHoveredGate(gate)}
                      onMouseLeave={() => setHoveredGate(null)}
                      onMouseMove={handleMouseMove}
                    >
                      <span className="text-[10px] relative z-10">{gate.id}</span>
                      
                      {/* Subtle glow effect on hover */}
                      <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-30 transition-opacity duration-200 bg-white" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Optimized Legend */}
      <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
        {[
          { status: 'Available', color: 'bg-green-500', icon: '✓' },
          { status: 'Occupied', color: 'bg-blue-500', icon: '✈' },
          { status: 'Delayed', color: 'bg-red-500', icon: '⚠' },
          { status: 'Maintenance', color: 'bg-yellow-500', icon: '🔧' }
        ].map((item) => (
          <div key={item.status} className="flex items-center space-x-2">
            <div className={`w-4 h-4 ${item.color} rounded flex items-center justify-center text-white text-xs font-bold`}>
              {getStatusIcon(item.status as Gate['status'])}
            </div>
            <span className="text-gray-700 font-medium">{item.status}</span>
          </div>
        ))}
      </div>

      {/* Smart Positioned Tooltip */}
      {hoveredGate && (
        <div 
          className="absolute bg-gray-900 text-white text-xs rounded-lg px-3 py-2 z-50 pointer-events-none shadow-xl border border-gray-700 transition-opacity duration-200"
          style={{
            left: `${tooltipPosition.x}px`,
            top: `${tooltipPosition.y}px`,
            minWidth: '160px',
            maxWidth: '200px'
          }}
        >
          <div className="font-semibold text-white mb-1">Gate {hoveredGate.id}</div>
          <div className="text-gray-200 flex items-center">
            <span className="inline-block w-2 h-2 rounded-full mr-2 bg-current" 
                  style={{ 
                    backgroundColor: hoveredGate.status === 'Available' ? '#10b981' : 
                                   hoveredGate.status === 'Occupied' ? '#3b82f6' : 
                                   hoveredGate.status === 'Delayed' ? '#ef4444' : '#f59e0b' 
                  }} 
            />
            Status: {hoveredGate.status}
          </div>
          {hoveredGate.flight && (
            <div className="text-gray-200">Flight: {hoveredGate.flight}</div>
          )}
          {hoveredGate.aircraft && (
            <div className="text-gray-200">Aircraft: {hoveredGate.aircraft}</div>
          )}
          {hoveredGate.nextDeparture && (
            <div className="text-gray-200">Next: {hoveredGate.nextDeparture}</div>
          )}
          
          {/* Tooltip Arrow */}
          <div 
            className="absolute w-2 h-2 bg-gray-900 border-l border-b border-gray-700 transform rotate-45"
            style={{
              left: '12px',
              bottom: '-4px'
            }}
          />
        </div>
      )}
    </div>
  )
})