import React, { useState, useEffect, useCallback } from 'react'
import { Airport } from '@/data/airportData'

interface HeatmapCell {
  terminal: string
  gate: string
  density: number
  passengers: number
  predictedDelay: number
  lastUpdate: string
}

interface TerminalDensityHeatmapProps {
  selectedAirport: Airport
}

export const TerminalDensityHeatmap = React.memo(({ selectedAirport }: TerminalDensityHeatmapProps) => {
  const [heatmapData, setHeatmapData] = useState<HeatmapCell[][]>([])
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const containerRef = React.useRef<HTMLDivElement>(null)

  useEffect(() => {
    const generateHeatmapData = () => {
      const terminals = Object.keys(selectedAirport.gatesPerTerminal)
      
      return terminals.map(terminal => {
        const gateCount = selectedAirport.gatesPerTerminal[terminal]
        
        // Create individual gates with strict 15-gate limit
        const maxGates = Math.min(gateCount, 15)
        
        return Array.from({ length: maxGates }, (_, i) => {
          const gateNumber = i + 1
          const density = Math.floor(Math.random() * 100)
          const passengers = Math.floor(Math.random() * 200) + 50
          const predictedDelay = Math.floor(Math.random() * 45) + 5
          const now = new Date()
          const lastUpdate = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`
          
          return {
            terminal,
            gate: gateNumber.toString(), // Simple gate number (1, 2, 3, etc.)
            density,
            passengers,
            predictedDelay,
            lastUpdate
          }
        })
      })
    }

    const heatmapData = generateHeatmapData()
    
    // Debug: Log gate counts to ensure 15-gate limit
    console.log('Terminal Density Heatmap - Airport:', selectedAirport.code)
    heatmapData.forEach((terminalData, index) => {
      const terminal = terminalData[0]?.terminal
      console.log(`Terminal ${terminal}: ${terminalData.length} gates (max 15)`)
    })
    
    setHeatmapData(heatmapData)
    
    // Update every 1 hour as requested
    const interval = setInterval(() => {
      const newHeatmapData = generateHeatmapData()
      setHeatmapData(newHeatmapData)
    }, 3600000) // 1 hour = 3600000ms
    
    return () => clearInterval(interval)
  }, [selectedAirport])

  const getHeatColor = useCallback((density: number) => {
    if (density >= 80) return 'bg-blue-700 hover:bg-blue-800'
    if (density >= 60) return 'bg-blue-500 hover:bg-blue-600'
    if (density >= 40) return 'bg-blue-300 hover:bg-blue-400'
    if (density >= 20) return 'bg-blue-200 hover:bg-blue-300'
    return 'bg-blue-100 hover:bg-blue-200'
  }, [])

  const getIntensityLabel = useCallback((density: number) => {
    if (density >= 80) return 'High'
    if (density >= 40) return 'Medium'
    return 'Low'
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const relativeX = e.clientX - containerRect.left
    const relativeY = e.clientY - containerRect.top
    
    // Smart positioning for heatmap tooltip
    const tooltipWidth = 180
    const tooltipHeight = 120
    
    let x = relativeX + 15
    let y = relativeY - 10
    
    // Adjust if tooltip would go off edges
    if (x + tooltipWidth > containerRect.width) {
      x = relativeX - tooltipWidth - 15
    }
    
    if (y < 0) {
      y = relativeY + 25
    }
    
    if (y + tooltipHeight > containerRect.height) {
      y = relativeY - tooltipHeight - 15
    }
    
    setTooltipPosition({ x, y })
  }, [])

  const { averageDensity, peakDelay } = React.useMemo(() => {
    const flatData = heatmapData.flat()
    if (flatData.length === 0) return { averageDensity: 0, peakDelay: 0 }
    
    const totalDensity = flatData.reduce((sum, cell) => sum + cell.density, 0)
    const avgDensity = Math.round(totalDensity / flatData.length)
    const maxDelay = Math.max(...flatData.map(cell => cell.predictedDelay))
    
    return { averageDensity: avgDensity, peakDelay: maxDelay }
  }, [heatmapData])

  return (
    <div 
      ref={containerRef}
      className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900">Terminal Density Heatmap</h3>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-600 font-medium">Live Updates</span>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-1">Average Density</div>
          <div className="text-3xl font-bold text-gray-900">{averageDensity}%</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-1">Peak Delay</div>
          <div className="text-3xl font-bold text-gray-900">{peakDelay} mins</div>
        </div>
      </div>

      {/* Optimized Heatmap Grid */}
      <div className="relative overflow-x-auto">
        {/* Y-axis labels (Terminals) */}
        <div className="absolute left-0 top-8 flex flex-col space-y-2 z-10">
          {heatmapData.map((row, index) => (
            <div key={index} className="h-8 flex items-center justify-center w-8 text-sm font-medium text-gray-700 bg-white">
              T{row[0]?.terminal}
            </div>
          ))}
        </div>

        {/* Main heatmap */}
        <div className="ml-10">
          {/* X-axis labels (Individual Gates) */}
          <div className="flex space-x-1 mb-2 overflow-x-auto">
            {heatmapData[0]?.map((cell, index) => (
              <div key={index} className="w-8 text-center text-xs font-medium text-gray-700 flex-shrink-0">
                {cell.gate}
              </div>
            ))}
          </div>

          {/* Heatmap cells */}
          <div className="space-y-2">
            {heatmapData.map((row, rowIndex) => (
              <div key={rowIndex} className="flex space-x-1">
                {row.map((cell, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`w-8 h-8 ${getHeatColor(cell.density)} rounded cursor-pointer transition-all duration-200 flex items-center justify-center text-white text-xs font-bold relative flex-shrink-0 hover:scale-110 hover:shadow-lg group`}
                    onMouseEnter={() => setHoveredCell(cell)}
                    onMouseLeave={() => setHoveredCell(null)}
                    onMouseMove={handleMouseMove}
                    title={`Gate ${cell.terminal}${cell.gate}`}
                  >
                    {cell.density}
                    
                    {/* Subtle glow effect on hover */}
                    <div className="absolute inset-0 rounded opacity-0 group-hover:opacity-30 transition-opacity duration-200 bg-white" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Smart Positioned Tooltip - Moved outside nested containers */}
      {hoveredCell && (
        <div
          className="absolute bg-gray-900 text-white text-xs rounded-lg px-3 py-2 z-[9999] pointer-events-none shadow-xl border border-gray-700 transition-opacity duration-200"
          style={{
            left: `${tooltipPosition.x}px`,
            top: `${tooltipPosition.y}px`,
            minWidth: '160px',
            maxWidth: '200px'
          }}
        >
          <div className="font-semibold text-white mb-1">Terminal {hoveredCell.terminal} - Gate {hoveredCell.gate}</div>
          <div className="text-gray-200 flex items-center mb-1">
            <span className="inline-block w-2 h-2 rounded-full mr-2 bg-current" 
                  style={{ 
                    backgroundColor: hoveredCell.density >= 80 ? '#1d4ed8' : 
                                   hoveredCell.density >= 60 ? '#3b82f6' : 
                                   hoveredCell.density >= 40 ? '#93c5fd' : 
                                   hoveredCell.density >= 20 ? '#bfdbfe' : '#dbeafe' 
                  }} 
            />
            Density: {hoveredCell.density}%
          </div>
          <div className="text-gray-200">Passengers: {hoveredCell.passengers}</div>
          <div className="text-gray-200">Predicted Delay: {hoveredCell.predictedDelay} mins</div>
          <div className="text-gray-200">Last Update: {hoveredCell.lastUpdate}</div>
          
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

      {/* Optimized Legend */}
      <div className="flex items-center justify-center space-x-6 mt-6">
        <div className="flex items-center space-x-4 text-sm">
          <span className="text-gray-700 font-medium">Density:</span>
          {[
            { color: 'bg-blue-100', label: 'Low (0-19%)' },
            { color: 'bg-blue-300', label: 'Medium (20-79%)' },
            { color: 'bg-blue-700', label: 'High (80-100%)' }
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center space-x-2">
              <div className={`w-4 h-4 ${color} rounded`}></div>
              <span className="text-gray-600">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})