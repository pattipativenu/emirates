import { useState, useEffect } from 'react'
import { globalMetrics } from '@/store/globalMetrics'

export function RevenueImpact() {
  const [hoveredLine, setHoveredLine] = useState<number | null>(null)
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today')
  const [liveData, setLiveData] = useState(new Date())
  const [hoveredPoint, setHoveredPoint] = useState<{ lineIndex: number, pointIndex: number, value: number, time: string } | null>(null)
  const [showChart, setShowChart] = useState(true)
  const [mousePosition, setMousePosition] = useState<{ x: number, y: number } | null>(null)
  const [activeTimeIndex, setActiveTimeIndex] = useState<number | null>(null)

  // Live updates every hour
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData(new Date())
    }, 3600000) // 1 hour = 3600000 ms
    return () => clearInterval(interval)
  }, [])

  // Subscribe to global metrics updates for future use
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      // Future: Update component when metrics change
    })
    return unsubscribe
  }, [])

  // Regional revenue data with live time tracking
  const getRevenueData = () => {
    const multiplier = selectedPeriod === 'today' ? 1 : selectedPeriod === 'week' ? 7 : 30
    const variance = 1.0 // Fixed variance to prevent chart shape changes

    // Regional multipliers for different amounts
    const regions = {
      'Distribution Cost': { base: -420000, region: 'Middle East & Asia' },
      'Fuel Savings': { base: 380000, region: 'Global Operations' },
      'Crew Overtime': { base: -185000, region: 'Europe & Americas' },
      'Maintenance Savings': { base: 125000, region: 'UAE & Regional' }
    }

    return [
      {
        label: 'Distribution Cost',
        shortLabel: 'Distribution',
        amount: Math.round(regions['Distribution Cost'].base * multiplier * variance),
        percentage: Math.round(-8.5 * variance),
        description: 'Flight delays, cancellations, and operational disruptions across regions',
        color: '#dc2626',
        gradientFrom: '#fef2f2',
        gradientTo: '#fee2e2',
        icon: '🚛',
        trend: 'increasing',
        category: 'Cost',
        impact: 'high',
        region: regions['Distribution Cost'].region,
        chartData: generateChartData(regions['Distribution Cost'].base * multiplier * variance, 'distribution'),
        kpi: 'Avg delay: 12 min',
        target: regions['Distribution Cost'].base * 0.8 * multiplier
      },
      {
        label: 'Fuel Savings',
        shortLabel: 'Fuel',
        amount: Math.round(regions['Fuel Savings'].base * multiplier * variance),
        percentage: Math.round(5.2 * variance),
        description: 'Route optimization and fuel efficiency across global operations',
        color: '#059669',
        gradientFrom: '#f0fdf4',
        gradientTo: '#dcfce7',
        icon: '⛽',
        trend: 'improving',
        category: 'Savings',
        impact: 'high',
        region: regions['Fuel Savings'].region,
        chartData: generateChartData(regions['Fuel Savings'].base * multiplier * variance, 'fuel'),
        kpi: 'Efficiency: +3.2%',
        target: regions['Fuel Savings'].base * 1.2 * multiplier
      },
      {
        label: 'Crew Overtime',
        shortLabel: 'Crew',
        amount: Math.round(regions['Crew Overtime'].base * multiplier * variance),
        percentage: Math.round(-3.8 * variance),
        description: 'Extended duty periods and scheduling costs in key regions',
        color: '#d97706',
        gradientFrom: '#fffbeb',
        gradientTo: '#fef3c7',
        icon: '👥',
        trend: 'stable',
        category: 'Cost',
        impact: 'medium',
        region: regions['Crew Overtime'].region,
        chartData: generateChartData(regions['Crew Overtime'].base * multiplier * variance, 'crew'),
        kpi: 'Overtime: 8.5%',
        target: regions['Crew Overtime'].base * 0.7 * multiplier
      },
      {
        label: 'Maintenance Savings',
        shortLabel: 'Maintenance',
        amount: Math.round(regions['Maintenance Savings'].base * multiplier * variance),
        percentage: Math.round(2.1 * variance),
        description: 'Predictive maintenance optimization across regional hubs',
        color: '#7c3aed',
        gradientFrom: '#faf5ff',
        gradientTo: '#f3e8ff',
        icon: '🔧',
        trend: 'improving',
        category: 'Savings',
        impact: 'medium',
        region: regions['Maintenance Savings'].region,
        chartData: generateChartData(regions['Maintenance Savings'].base * multiplier * variance, 'maintenance'),
        kpi: 'Efficiency: +1.8%',
        target: regions['Maintenance Savings'].base * 1.3 * multiplier
      }
    ]
  }

  // Generate chart data with live time tracking
  const generateChartData = (baseValue: number, type: string) => {
    const points = []
    const now = new Date()
    const currentHour = now.getHours()

    let timePoints = selectedPeriod === 'today' ? 24 : selectedPeriod === 'week' ? 7 : 6 // Changed from 30 to 6 weeks
    let maxPoints = timePoints

    // For today view, only show data up to current hour
    if (selectedPeriod === 'today') {
      maxPoints = Math.min(currentHour + 1, 24)
    }

    for (let i = 0; i < timePoints; i++) {
      const progress = i / (timePoints - 1)
      let value = baseValue
      let timeLabel = ''
      let hasData = true

      // Generate time labels based on period
      if (selectedPeriod === 'today') {
        timeLabel = `${i.toString().padStart(2, '0')}:00`
        hasData = i <= currentHour // Only show data up to current hour
      } else if (selectedPeriod === 'week') {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        timeLabel = days[i] || `Day ${i + 1}`
      } else {
        // Generate proper week labels for the last 6 weeks
        const weeksAgo = 5 - i // Start from 5 weeks ago to current week
        const weekDate = new Date(now)
        weekDate.setDate(weekDate.getDate() - (weeksAgo * 7))
        const weekStart = new Date(weekDate)
        weekStart.setDate(weekDate.getDate() - weekDate.getDay() + 1) // Get Monday of that week
        
        const month = weekStart.toLocaleDateString('en-US', { month: 'short' })
        const day = weekStart.getDate()
        timeLabel = `${month} ${day}`
      }

      // Create deterministic patterns to prevent chart jittering
      if (hasData) {
        switch (type) {
          case 'distribution':
            value *= (0.8 + 0.3 * Math.sin(progress * Math.PI * 2.2))
            break
          case 'fuel':
            value *= (0.9 + 0.2 * Math.cos(progress * Math.PI * 1.5))
            break
          case 'crew':
            value *= (0.85 + 0.25 * Math.sin(progress * Math.PI * 2.8))
            break
          case 'maintenance':
            value *= (0.95 + 0.15 * Math.cos(progress * Math.PI * 2.3))
            break
        }
      } else {
        value = 0 // No data for future hours
      }

      points.push({
        x: i,
        y: value,
        timeLabel,
        hasData,
        normalizedX: (progress * 100),
        normalizedY: value ? 50 + (value / Math.abs(baseValue)) * 40 : null
      })
    }

    return points
  }

  // Get time range labels
  const getTimeRangeLabels = () => {
    if (selectedPeriod === 'today') {
      return Array.from({ length: 6 }, (_, i) => `${i * 4}:00`)
    } else if (selectedPeriod === 'week') {
      return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    } else {
      return Array.from({ length: 6 }, (_, i) => `Week ${i * 5 + 1}`)
    }
  }

  const revenueData = getRevenueData()
  const netImpact = revenueData.reduce((sum, item) => sum + item.amount, 0)
  const positiveImpact = revenueData.filter(item => item.amount > 0).reduce((sum, item) => sum + item.amount, 0)
  const negativeImpact = revenueData.filter(item => item.amount < 0).reduce((sum, item) => sum + item.amount, 0)

  const formatCurrency = (amount: number) => {
    const absAmount = Math.abs(amount)
    if (absAmount >= 1000000) {
      return `${amount < 0 ? '-' : '+'}$${(absAmount / 1000000).toFixed(1)}M`
    } else if (absAmount >= 1000) {
      return `${amount < 0 ? '-' : '+'}$${(absAmount / 1000).toFixed(0)}k`
    }
    return `${amount < 0 ? '-' : '+'}$${absAmount}`
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return '📈'
      case 'stable': return '➡️'
      case 'increasing': return '📉'
      default: return '➡️'
    }
  }

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header Section - White Background */}
      <div className="bg-white px-8 py-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Revenue Impact</h3>
            <div className="flex items-center space-x-3 mt-2">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-gray-600 text-sm">Hourly Updates</span>
              </div>
              <div className="text-gray-500 text-sm">
                Last updated: {liveData.toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Enhanced Period Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            {(['today', 'week', 'month'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all capitalize ${selectedPeriod === period
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-8">
        {/* Key Metrics Overview */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 border border-emerald-200">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-200/30 rounded-full -mr-10 -mt-10"></div>
            <div className="relative">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="text-emerald-700 font-medium text-sm">Total Savings</span>
              </div>
              <div className="text-3xl font-bold text-emerald-900 mb-1">{formatCurrency(positiveImpact)}</div>
              <div className="text-emerald-600 text-sm">
                {revenueData.filter(item => item.amount > 0).length} positive contributors
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-50 to-red-100 p-6 border border-red-200">
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-200/30 rounded-full -mr-10 -mt-10"></div>
            <div className="relative">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-red-700 font-medium text-sm">Total Costs</span>
              </div>
              <div className="text-3xl font-bold text-red-900 mb-1">{formatCurrency(Math.abs(negativeImpact))}</div>
              <div className="text-red-600 text-sm">
                {revenueData.filter(item => item.amount < 0).length} cost factors
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-6 border border-slate-200">
            <div className="absolute top-0 right-0 w-20 h-20 bg-slate-200/30 rounded-full -mr-10 -mt-10"></div>
            <div className="relative">
              <div className="flex items-center space-x-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${netImpact >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                <span className="text-slate-700 font-medium text-sm">Net Impact</span>
              </div>
              <div className={`text-3xl font-bold mb-1 ${netImpact >= 0 ? 'text-emerald-900' : 'text-red-900'}`}>
                {formatCurrency(netImpact)}
              </div>
              <div className={`text-sm ${netImpact >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {selectedPeriod === 'today' ? 'Today' : selectedPeriod === 'week' ? 'This Week' : 'This Month'}
              </div>
            </div>
          </div>
        </div>

        {/* Chart/Cards Toggle Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-xl font-bold text-gray-900">Revenue Impact Trends</h4>
              <p className="text-gray-600 text-sm mt-1">
                {selectedPeriod === 'today' ? 'Hourly breakdown for the last 24 hours' :
                  selectedPeriod === 'week' ? 'Daily breakdown for the last 7 days' :
                    'Weekly breakdown for the last 6 weeks'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Chart Toggle Button */}
              <button
                onClick={() => setShowChart(!showChart)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${showChart
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {showChart ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  )}
                </svg>
                <span>{showChart ? 'Cards View' : 'Chart View'}</span>
              </button>
            </div>
          </div>

          {/* Conditional Content */}
          <div className="transition-all duration-500 ease-in-out">
            {showChart ? (
              /* Chart View */
              <div className="animate-fadeIn">
                {/* Chart Container with Fixed Sidebar */}
                <div className="flex gap-6">
                  <div
                    className="relative h-96 flex-1 bg-gradient-to-br from-gray-50/50 to-white rounded-xl border border-gray-100"
                    onMouseLeave={() => {
                      setHoveredLine(null)
                      setHoveredPoint(null)
                      setMousePosition(null)
                      setActiveTimeIndex(null)
                    }}
                  >
                    <svg className="w-full h-full" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
                      {/* Enhanced Grid and Gradients */}
                      <defs>
                        {/* Subtle grid pattern */}
                        <pattern id="chartGrid" width="40" height="30" patternUnits="userSpaceOnUse">
                          <path d="M 40 0 L 0 0 0 30" fill="none" stroke="#f8fafc" strokeWidth="0.5" />
                        </pattern>

                        {/* Enhanced gradients for area fills */}
                        {revenueData.map((item, index) => (
                          <linearGradient key={index} id={`gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={item.color} stopOpacity="0.15" />
                            <stop offset="50%" stopColor={item.color} stopOpacity="0.08" />
                            <stop offset="100%" stopColor={item.color} stopOpacity="0.02" />
                          </linearGradient>
                        ))}

                        {/* Glow filter for active line */}
                        <filter id="glow">
                          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                          <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <rect width="800" height="400" fill="url(#chartGrid)" />

                      {/* Enhanced Y-axis */}
                      <g className="text-xs fill-gray-400">
                        <line x1="60" y1="60" x2="60" y2="340" stroke="#e2e8f0" strokeWidth="1" />
                        <text x="55" y="65" textAnchor="end" className="font-medium">High</text>
                        <text x="55" y="205" textAnchor="end" className="font-medium">Baseline</text>
                        <text x="55" y="345" textAnchor="end" className="font-medium">Low</text>
                      </g>

                      {/* Enhanced X-axis with exact time alignment */}
                      <g className="text-xs fill-gray-400">
                        <line x1="60" y1="340" x2="740" y2="340" stroke="#e2e8f0" strokeWidth="1" />
                        {revenueData[0].chartData.map((point, index) => {
                          // Show every 4th label for today, all labels for week and month (now only 6 weeks)
                          const shouldShowLabel = selectedPeriod === 'today' ? index % 4 === 0 : true
                          if (!shouldShowLabel) return null

                          const x = 80 + (index / (revenueData[0].chartData.length - 1)) * 640
                          return (
                            <g key={index}>
                              <line x1={x} y1="340" x2={x} y2="345" stroke="#e2e8f0" strokeWidth="1" />
                              <text x={x} y="360" textAnchor="middle" className="font-medium text-xs">
                                {point.timeLabel}
                              </text>
                            </g>
                          )
                        })}
                      </g>

                      {/* Vertical cursor line */}
                      {mousePosition && activeTimeIndex !== null && (
                        <line
                          x1={80 + (activeTimeIndex / (revenueData[0].chartData.length - 1)) * 640}
                          y1="60"
                          x2={80 + (activeTimeIndex / (revenueData[0].chartData.length - 1)) * 640}
                          y2="340"
                          stroke="#6b7280"
                          strokeWidth="1"
                          strokeDasharray="4,4"
                          className="transition-all duration-200 ease-out"
                          style={{ opacity: 0.6 }}
                        />
                      )}

                      {/* Chart Lines with Smooth Curves */}
                      {revenueData.map((item, lineIndex) => {
                        const isHovered = hoveredLine === lineIndex
                        const isOtherHovered = hoveredLine !== null && hoveredLine !== lineIndex

                        // Create smooth Bezier curve path
                        const createSmoothPath = (points: any[]) => {
                          if (points.length < 2) return ''

                          let path = `M ${80 + (points[0].x / (points.length - 1)) * 640} ${60 + (points[0].normalizedY / 100) * 280}`

                          for (let i = 1; i < points.length; i++) {
                            const x = 80 + (points[i].x / (points.length - 1)) * 640
                            const y = 60 + (points[i].normalizedY / 100) * 280
                            const prevX = 80 + (points[i - 1].x / (points.length - 1)) * 640
                            const prevY = 60 + (points[i - 1].normalizedY / 100) * 280

                            const cpX1 = prevX + (x - prevX) * 0.4
                            const cpY1 = prevY
                            const cpX2 = prevX + (x - prevX) * 0.6
                            const cpY2 = y

                            path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${y}`
                          }

                          return path
                        }

                        const pathData = createSmoothPath(item.chartData)
                        const areaPath = pathData + ` L 720 340 L 80 340 Z`

                        return (
                          <g key={lineIndex}>
                            {/* Area fill for hovered line */}
                            {isHovered && (
                              <path
                                d={areaPath}
                                fill={`url(#gradient-${lineIndex})`}
                                className="transition-all duration-400 ease-out"
                                style={{ pointerEvents: 'none' }}
                              />
                            )}

                            {/* Main smooth line */}
                            <path
                              d={pathData}
                              fill="none"
                              stroke={item.color}
                              strokeWidth={isHovered ? "3" : isOtherHovered ? "1.5" : "2"}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="transition-all duration-400 ease-out"
                              style={{
                                opacity: isOtherHovered ? 0.25 : 1,
                                filter: isHovered ? 'url(#glow)' : 'none',
                                pointerEvents: 'none'
                              }}
                            />

                            {/* Single active data point */}
                            {isHovered && activeTimeIndex !== null && (
                              <circle
                                cx={80 + (activeTimeIndex / (item.chartData.length - 1)) * 640}
                                cy={60 + ((item.chartData[activeTimeIndex]?.normalizedY || 0) / 100) * 280}
                                r="5"
                                fill={item.color}
                                stroke="white"
                                strokeWidth="3"
                                className="transition-all duration-200 ease-out animate-pulse"
                                style={{
                                  filter: `drop-shadow(0 4px 8px ${item.color}40)`,
                                  pointerEvents: 'none'
                                }}
                              />
                            )}
                          </g>
                        )
                      })}

                      {/* Precise time-based interaction zones */}
                      {revenueData[0].chartData.map((_, timeIndex) => {
                        const x = 80 + (timeIndex / (revenueData[0].chartData.length - 1)) * 640
                        const snapThreshold = 640 / (revenueData[0].chartData.length - 1) / 2

                        return (
                          <rect
                            key={timeIndex}
                            x={x - snapThreshold}
                            y="60"
                            width={snapThreshold * 2}
                            height="280"
                            fill="transparent"
                            className="cursor-crosshair"
                            onMouseEnter={(e) => {
                              const svgRect = e.currentTarget.closest('svg')?.getBoundingClientRect()
                              if (!svgRect) return

                              const mouseX = e.clientX - svgRect.left
                              const mouseY = e.clientY - svgRect.top

                              setMousePosition({
                                x: (mouseX / svgRect.width) * 800,
                                y: (mouseY / svgRect.height) * 400
                              })
                              setActiveTimeIndex(timeIndex)

                              // Find closest line at this exact time point
                              let closestLine = 0
                              let minDistance = Infinity
                              const chartY = (mouseY / svgRect.height) * 400

                              revenueData.forEach((item, index) => {
                                const lineY = 60 + ((item.chartData[timeIndex]?.normalizedY || 0) / 100) * 280
                                const distance = Math.abs(chartY - lineY)
                                if (distance < minDistance) {
                                  minDistance = distance
                                  closestLine = index
                                }
                              })

                              if (minDistance < 60 && revenueData[closestLine].chartData[timeIndex].hasData) {
                                setHoveredLine(closestLine)
                                setHoveredPoint({
                                  lineIndex: closestLine,
                                  pointIndex: timeIndex,
                                  value: revenueData[closestLine].chartData[timeIndex].y,
                                  time: revenueData[closestLine].chartData[timeIndex].timeLabel
                                })
                              }
                            }}
                            onMouseLeave={() => {
                              setHoveredLine(null)
                              setHoveredPoint(null)
                              setMousePosition(null)
                              setActiveTimeIndex(null)
                            }}
                          />
                        )
                      })}
                    </svg>
                  </div>

                  {/* Fixed Sidebar for Data Display */}
                  <div className="w-72 bg-white rounded-xl border border-gray-200 p-4">
                    <div className="mb-4">
                      <h5 className="font-semibold text-gray-900 text-sm mb-1">Overall Revenue Impact</h5>
                      <div className={`text-2xl font-bold ${netImpact >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {formatCurrency(netImpact)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {selectedPeriod === 'today' ? 'Today' : selectedPeriod === 'week' ? 'This Week' : 'This Month'}
                      </div>
                    </div>

                    {hoveredPoint ? (
                      /* Active Data Point */
                      <div className="border-t border-gray-200 pt-4">
                        <div className="flex items-center space-x-2 mb-3">
                          <div
                            className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: revenueData[hoveredPoint.lineIndex]?.color }}
                          ></div>
                          <span className="font-semibold text-gray-900 text-sm">
                            {revenueData[hoveredPoint.lineIndex]?.label}
                          </span>
                        </div>

                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-gray-500">
                              {selectedPeriod === 'today' ? 'Time: ' : selectedPeriod === 'week' ? 'Day: ' : 'Week: '}
                            </span>
                            <span className="font-medium">{hoveredPoint.time}</span>
                          </div>

                          <div>
                            <span className="text-gray-500">Region: </span>
                            <span className="font-medium">{revenueData[hoveredPoint.lineIndex]?.region}</span>
                          </div>

                          <div>
                            <span className="text-gray-500">Amount: </span>
                            <span className={`font-bold ${hoveredPoint.value >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                              {formatCurrency(hoveredPoint.value)}
                            </span>
                          </div>

                          <div>
                            <span className="text-gray-500">KPI: </span>
                            <span className="font-medium">{revenueData[hoveredPoint.lineIndex]?.kpi}</span>
                          </div>

                          <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
                            {revenueData[hoveredPoint.lineIndex]?.description}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Summary View */
                      <div className="border-t border-gray-200 pt-4 space-y-3">
                        <div className="text-xs font-medium text-gray-700 mb-2">Regional Breakdown</div>
                        {revenueData.map((item, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: item.color }}
                              ></div>
                              <span className="text-gray-700">{item.shortLabel}</span>
                            </div>
                            <div className={`font-semibold ${item.amount < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                              {formatCurrency(item.amount)}
                            </div>
                          </div>
                        ))}

                        <div className="mt-4 pt-3 border-t border-gray-100">
                          <div className="text-xs text-gray-500 mb-2">
                            Hover over the chart to see detailed data points
                          </div>
                          <div className="text-xs text-gray-400">
                            {selectedPeriod === 'today' && `Live data up to ${new Date().getHours()}:00`}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chart Legend */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  {revenueData.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-300 ease-out ${hoveredLine === index ? 'bg-gray-50 shadow-sm scale-105' : 'hover:bg-gray-50'
                        }`}
                      onMouseEnter={() => {
                        setHoveredLine(index)
                        setHoveredPoint(null)
                      }}
                      onMouseLeave={() => {
                        setHoveredLine(null)
                        setHoveredPoint(null)
                      }}
                    >
                      <div className="flex items-center space-x-2">
                        <div className="text-lg">{item.icon}</div>
                        <div
                          className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: item.color }}
                        ></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 text-sm truncate">
                          {item.shortLabel}
                        </div>
                        <div className={`text-sm font-bold ${item.amount < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {formatCurrency(item.amount)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Cards View */
              <div className="animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {revenueData.map((item, index) => (
                    <div
                      key={index}
                      className="relative overflow-hidden rounded-2xl border-2 border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300 cursor-pointer group"
                      style={{
                        background: `linear-gradient(135deg, ${item.gradientFrom} 0%, ${item.gradientTo} 100%)`
                      }}
                    >
                      {/* Background Pattern */}
                      <div className="absolute inset-0 opacity-5">
                        <div className="absolute top-0 right-0 w-32 h-32 rounded-full"
                          style={{ backgroundColor: item.color, transform: 'translate(25%, -25%)' }}></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full"
                          style={{ backgroundColor: item.color, transform: 'translate(-25%, 25%)' }}></div>
                      </div>

                      <div className="relative p-6">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="text-3xl">{item.icon}</div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-lg">{item.label}</h4>
                              <div className="flex items-center space-x-2 mt-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.category === 'Savings'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-red-100 text-red-700'
                                  }`}>
                                  {item.category}
                                </span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.impact === 'high'
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-blue-100 text-blue-700'
                                  }`}>
                                  {item.impact} impact
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Trend Indicator */}
                          <div className="text-right">
                            <div className="text-2xl mb-1">{getTrendIcon(item.trend)}</div>
                            <div className="text-xs text-gray-600 capitalize">{item.trend}</div>
                          </div>
                        </div>

                        {/* Main Value */}
                        <div className="mb-4">
                          <div className={`text-4xl font-bold mb-2 ${item.amount >= 0 ? 'text-emerald-600' : 'text-red-600'
                            }`}>
                            {formatCurrency(item.amount)}
                          </div>
                          <div className="flex items-center justify-between">
                            <div className={`text-sm font-semibold ${item.percentage >= 0 ? 'text-emerald-600' : 'text-red-600'
                              }`}>
                              {item.percentage > 0 ? '+' : ''}{item.percentage}% vs target
                            </div>
                            <div className="text-sm text-gray-600">{item.kpi}</div>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-xs text-gray-600 mb-2">
                            <span>Current</span>
                            <span>Target: {formatCurrency(item.target)}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                            <div
                              className="h-3 rounded-full transition-all duration-300 ease-out relative"
                              style={{
                                width: `${Math.min(Math.abs(item.amount / item.target) * 100, 100)}%`,
                                backgroundColor: item.color
                              }}
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-30"></div>
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-gray-700 leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Items & Insights */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-xl font-bold text-gray-900">Key Insights & Actions</h4>
              <p className="text-gray-600 text-sm mt-1">
                Based on {selectedPeriod === 'today' ? 'today\'s' : selectedPeriod === 'week' ? 'this week\'s' : 'this month\'s'} performance
              </p>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${netImpact >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(netImpact)}
              </div>
              <div className="text-sm text-gray-600">Net Impact</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Performers */}
            <div className="bg-white rounded-xl p-5 border border-emerald-200">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <h5 className="font-semibold text-emerald-800">Top Performers</h5>
              </div>
              <div className="space-y-3">
                {revenueData
                  .filter(item => item.amount > 0)
                  .sort((a, b) => b.amount - a.amount)
                  .map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-sm font-medium text-gray-700">{item.shortLabel}</span>
                      </div>
                      <div className="text-emerald-600 font-bold text-sm">
                        {formatCurrency(item.amount)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Areas for Improvement */}
            <div className="bg-white rounded-xl p-5 border border-red-200">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <h5 className="font-semibold text-red-800">Areas for Improvement</h5>
              </div>
              <div className="space-y-3">
                {revenueData
                  .filter(item => item.amount < 0)
                  .sort((a, b) => a.amount - b.amount)
                  .map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-sm font-medium text-gray-700">{item.shortLabel}</span>
                      </div>
                      <div className="text-red-600 font-bold text-sm">
                        {formatCurrency(Math.abs(item.amount))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {revenueData.filter(item => item.amount > 0).length}
                </div>
                <div className="text-xs text-gray-600">Positive Metrics</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {revenueData.filter(item => item.amount < 0).length}
                </div>
                <div className="text-xs text-gray-600">Cost Factors</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {revenueData.filter(item => item.trend === 'improving').length}
                </div>
                <div className="text-xs text-gray-600">Improving</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {Math.round(Math.abs(netImpact / (positiveImpact + Math.abs(negativeImpact))) * 100)}%
                </div>
                <div className="text-xs text-gray-600">Efficiency</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}