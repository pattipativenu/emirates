import { useState, useEffect } from 'react'
import { type CrewMember, type CrewWellnessMetrics } from '@/services/crewSupabaseService'
import { Heart, Moon, AlertTriangle, Activity, Zap, TrendingUp, TrendingDown, Minus, X } from 'lucide-react'

interface WellnessMetricsProps {
  crewMember: CrewMember
  wellnessMetrics?: CrewWellnessMetrics | null
  showTrends?: boolean
  realTimeUpdates?: boolean
  loading?: boolean
}

interface MetricData {
  sleepQuality: number
  heartRate: number
  liveHeartRate: number
  stressLevel: number
  fatigueLevel: number
  wellnessScore: number
  energyScore: number
  recoveryScore: number
  alertnessLevel: number
}

export function WellnessMetrics({
  crewMember,
  wellnessMetrics,
  showTrends = false,
  realTimeUpdates = false,
  loading = false
}: WellnessMetricsProps) {
  const [liveMetrics, setLiveMetrics] = useState<MetricData>({
    sleepQuality: 0,
    heartRate: 0,
    liveHeartRate: 0,
    stressLevel: 0,
    fatigueLevel: 0,
    wellnessScore: 0,
    energyScore: 0,
    recoveryScore: 0,
    alertnessLevel: 0
  })
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)

  // Generate unique duplicate data for each crew member
  useEffect(() => {
    const generateUniqueMetrics = () => {
      // Use crew ID as seed for consistent but unique data per crew member
      const seed = crewMember.id.split('_')[1] || '1'
      const seedNum = parseInt(seed) || 1

      // Generate base values with crew-specific variations
      const baseVariation = (seedNum * 7) % 30 // 0-29 variation
      const timeVariation = Math.sin(Date.now() / 100000) * 5 // Time-based variation

      return {
        sleepQuality: Math.max(40, Math.min(95, 70 + baseVariation + timeVariation)),
        heartRate: Math.max(55, Math.min(95, 70 + (seedNum % 15) + Math.sin(Date.now() / 50000) * 3)),
        liveHeartRate: Math.max(55, Math.min(95, 72 + (seedNum % 15) + Math.sin(Date.now() / 30000) * 4)),
        stressLevel: Math.max(10, Math.min(80, 30 + (seedNum % 25) + Math.cos(Date.now() / 80000) * 8)),
        fatigueLevel: crewMember.fatigueLevel || Math.max(15, Math.min(85, 40 + (seedNum % 30))),
        wellnessScore: Math.max(60, Math.min(95, 80 + (seedNum % 15) + Math.sin(Date.now() / 120000) * 5)),
        energyScore: Math.max(50, Math.min(90, 75 + (seedNum % 20) + Math.cos(Date.now() / 90000) * 6)),
        recoveryScore: Math.max(45, Math.min(90, 70 + (seedNum % 25) + Math.sin(Date.now() / 110000) * 7)),
        alertnessLevel: Math.max(60, Math.min(95, 80 + (seedNum % 15) + Math.cos(Date.now() / 70000) * 4))
      }
    }

    setLiveMetrics(generateUniqueMetrics())

    if (realTimeUpdates) {
      const interval = setInterval(() => {
        setLiveMetrics(generateUniqueMetrics())
      }, 30000) // Update every 30 seconds

      return () => clearInterval(interval)
    }
  }, [crewMember.id, realTimeUpdates])

  // Generate historical data for graphs
  const generateHistoricalData = (baseValue: number, days: number = 7) => {
    const data = []
    const seedNum = parseInt(crewMember.id.split('_')[1] || '1') || 1

    for (let i = days; i >= 0; i--) {
      const timestamp = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const dayVariation = Math.sin((seedNum + i) * 0.5) * 10
      const randomVariation = (Math.sin((seedNum * i) * 0.3) * 5)

      data.push({
        timestamp,
        value: Math.max(0, Math.min(100, baseValue + dayVariation + randomVariation)),
        // Additional data for sleep graph
        deep: Math.max(20, Math.min(40, 30 + dayVariation * 0.3)),
        rem: Math.max(15, Math.min(30, 22 + dayVariation * 0.2)),
        // Additional data for stress
        source: i % 3 === 0 ? 'work' : i % 3 === 1 ? 'travel' : 'personal'
      })
    }
    return data
  }

  // Generate strain and recovery data
  const generateStrainRecoveryData = () => {
    const data = []
    const seedNum = parseInt(crewMember.id.split('_')[1] || '1') || 1

    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const dayOfWeek = date.getDay()

      // Higher strain on work days, lower on rest days
      const baseStrain = dayOfWeek === 0 || dayOfWeek === 6 ? 8 : 14
      const strain = Math.max(5, Math.min(20, baseStrain + Math.sin((seedNum + i) * 0.7) * 4))

      // Recovery inversely related to strain with some variation
      const recovery = Math.max(30, Math.min(100, 85 - strain * 2 + Math.cos((seedNum + i) * 0.5) * 15))

      data.push({
        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
        strain,
        recovery,
        day: i
      })
    }
    return data
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Wellness Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-300 rounded-xl mb-2"></div>
              <div className="h-8 bg-gray-300 rounded-xl mb-2"></div>
              <div className="h-2 bg-gray-300 rounded-xl"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Color-coded status indicators with defined percentage zones
  const getScoreColor = (score: number, reverse = false) => {
    if (reverse) {
      // For fatigue and stress (lower is better)
      if (score <= 30) return 'text-green-600'
      if (score <= 60) return 'text-orange-600'
      return 'text-red-600'
    } else {
      // For wellness, sleep quality, heart rate (higher is better)
      if (score >= 80) return 'text-green-600'
      if (score >= 60) return 'text-orange-600'
      return 'text-red-600'
    }
  }

  const getProgressBarColor = (score: number, reverse = false) => {
    if (reverse) {
      if (score <= 30) return 'bg-green-500'
      if (score <= 60) return 'bg-orange-500'
      return 'bg-red-500'
    } else {
      if (score >= 80) return 'bg-green-500'
      if (score >= 60) return 'bg-orange-500'
      return 'bg-red-500'
    }
  }

  // Special color logic for heart rate (different thresholds)
  const getHeartRateColor = (rate: number) => {
    if (rate >= 60 && rate <= 90) return 'text-green-600'
    if ((rate >= 50 && rate <= 59) || (rate >= 91 && rate <= 100)) return 'text-orange-600'
    return 'text-red-600'
  }

  const getTrendIcon = (trend: 'improving' | 'declining' | 'stable') => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-3 h-3 text-green-500" />
      case 'declining':
        return <TrendingDown className="w-3 h-3 text-red-500" />
      case 'stable':
        return <Minus className="w-3 h-3 text-gray-500" />
    }
  }

  const sleepData = generateHistoricalData(liveMetrics.sleepQuality)
  const stressData = generateHistoricalData(liveMetrics.stressLevel)
  const strainRecoveryData = generateStrainRecoveryData()

  const metrics = [
    {
      id: 'sleep-quality',
      label: 'Sleep Quality',
      value: Math.round(liveMetrics.sleepQuality),
      unit: '%',
      icon: Moon,
      trend: 'stable' as const,
      reverse: false,
      clickable: true,
    },
    {
      id: 'heart-rate',
      label: 'Heart Rate',
      value: Math.round(liveMetrics.liveHeartRate),
      unit: 'bpm',
      icon: Heart,
      trend: 'stable' as const,
      reverse: false,
      isHeartRate: true,
      isLive: true,
      clickable: true,
    },
    {
      id: 'stress-level',
      label: 'Stress Level',
      value: Math.round(liveMetrics.stressLevel),
      unit: '%',
      icon: AlertTriangle,
      trend: 'stable' as const,
      reverse: true,
      clickable: true,
    },
    {
      id: 'fatigue-level',
      label: 'Fatigue Level',
      value: Math.round(liveMetrics.fatigueLevel),
      unit: '%',
      icon: AlertTriangle,
      reverse: true,
      clickable: true,
    },
    {
      id: 'wellness-score',
      label: 'Wellness Score',
      value: Math.round(liveMetrics.wellnessScore),
      unit: '%',
      icon: Heart,
      reverse: false,
      clickable: true,
    },
    {
      id: 'energy-score',
      label: 'Energy Score',
      value: Math.round(liveMetrics.energyScore),
      unit: '%',
      icon: Zap,
      reverse: false,
      clickable: true,
    },
    {
      id: 'recovery-score',
      label: 'Recovery Score',
      value: Math.round(liveMetrics.recoveryScore),
      unit: '%',
      icon: Activity,
      reverse: false,
      clickable: true,
    },
  ]

  // Metric Detail Modal Component
  const MetricDetailModal = ({ metricId, crewMember, liveMetrics, onClose }: {
    metricId: string
    crewMember: any
    liveMetrics: MetricData
    onClose: () => void
  }) => {
    // Handle keyboard events and prevent body scroll
    useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }

      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'

      return () => {
        document.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = ''
      }
    }, [onClose])

    const renderMetricContent = () => {
      switch (metricId) {
        case 'sleep-quality':
          return (
            <div className="space-y-6">
              <div className="text-center bg-blue-50 rounded-2xl p-6">
                <div className="text-6xl font-bold text-blue-600 mb-2">
                  {Math.round(liveMetrics.sleepQuality)}%
                </div>
                <div className="text-lg text-blue-800 font-semibold">Current Sleep Quality</div>
                <div className="text-sm text-blue-600 mt-2">
                  {liveMetrics.sleepQuality >= 80 ? 'Excellent' :
                    liveMetrics.sleepQuality >= 60 ? 'Good' :
                      liveMetrics.sleepQuality >= 40 ? 'Fair' : 'Poor'} sleep performance
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Sleep Performance</h3>
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                      <span className="text-gray-700">Sleep Quality</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-blue-300 rounded-full"></div>
                      <span className="text-gray-700">Deep Sleep</span>
                    </div>
                  </div>
                </div>

                <div className="h-48 flex items-end space-x-2">
                  {sleepData.slice(0, 7).map((day, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-blue-600 rounded-t-lg transition-all duration-300 hover:bg-blue-700 relative group"
                        style={{ height: `${(day.value / 100) * 160}px` }}
                      >
                        <div
                          className="w-full bg-blue-300 rounded-t-lg"
                          style={{ height: `${(day.deep / 40) * 100}%` }}
                        ></div>
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap">
                          {Math.round(day.value)}%
                        </div>
                      </div>
                      <div className="text-xs text-gray-600 mt-2 font-medium">
                        {day.timestamp.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">Sleep Analysis</h4>
                <p className="text-xs text-blue-800">
                  Average sleep quality: {Math.round(liveMetrics.sleepQuality)}% over the past week.
                  {liveMetrics.sleepQuality >= 80 ? ' Excellent recovery patterns.' :
                    liveMetrics.sleepQuality >= 60 ? ' Good sleep consistency.' :
                      ' Consider optimizing sleep schedule.'}
                </p>
              </div>
            </div>
          )

        case 'stress-level':
          return (
            <div className="space-y-6">
              <div className="text-center bg-yellow-50 rounded-2xl p-6">
                <div className="text-6xl font-bold text-yellow-600 mb-2">
                  {Math.round(liveMetrics.stressLevel)}%
                </div>
                <div className="text-lg text-yellow-800 font-semibold">Current Stress Level</div>
                <div className="text-sm text-yellow-600 mt-2">
                  {liveMetrics.stressLevel <= 30 ? 'Low stress - Optimal' :
                    liveMetrics.stressLevel <= 60 ? 'Moderate stress' :
                      'High stress - Monitor closely'}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Stress Trend</h3>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-xs text-gray-700">Stress Level</span>
                  </div>
                </div>

                <div className="h-48 relative">
                  <svg className="w-full h-full" viewBox="0 0 350 180">
                    {/* Grid lines */}
                    {[0, 25, 50, 75, 100].map(y => (
                      <line key={y} x1="30" y1={150 - (y * 1.2)} x2="320" y2={150 - (y * 1.2)} stroke="#f3f4f6" strokeWidth="1" />
                    ))}

                    {/* Y-axis labels */}
                    {[0, 25, 50, 75, 100].map(y => (
                      <text key={y} x="20" y={155 - (y * 1.2)} fill="#6b7280" fontSize="10" textAnchor="end">{y}%</text>
                    ))}

                    {/* X-axis labels */}
                    {stressData.slice(0, 7).map((point, index) => (
                      <text
                        key={index}
                        x={30 + (index / 6) * 290}
                        y="170"
                        fill="#6b7280"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        {point.timestamp.toLocaleDateString('en-US', { weekday: 'short' })}
                      </text>
                    ))}

                    {/* Stress line */}
                    <polyline
                      fill="none"
                      stroke="#eab308"
                      strokeWidth="2"
                      points={stressData.slice(0, 7).map((point, index) =>
                        `${30 + (index / 6) * 290},${150 - (point.value * 1.2)}`
                      ).join(' ')}
                    />

                    {/* Data points */}
                    {stressData.slice(0, 7).map((point, index) => (
                      <circle
                        key={index}
                        cx={30 + (index / 6) * 290}
                        cy={150 - (point.value * 1.2)}
                        r="3"
                        fill="#eab308"
                        stroke="#ffffff"
                        strokeWidth="1"
                      />
                    ))}
                  </svg>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-yellow-900 mb-2">Stress Analysis</h4>
                <p className="text-xs text-yellow-800">
                  Current stress level: {Math.round(liveMetrics.stressLevel)}%.
                  {liveMetrics.stressLevel > 60 ? ' Consider stress management techniques.' :
                    ' Stress levels are manageable.'}
                </p>
              </div>
            </div>
          )

        case 'recovery-score':
          return (
            <div className="space-y-6">
              <div className="text-center bg-green-50 rounded-2xl p-6">
                <div className="text-6xl font-bold text-green-600 mb-2">
                  {Math.round(liveMetrics.recoveryScore)}
                </div>
                <div className="text-lg text-green-800 font-semibold">Recovery Score</div>
                <div className="text-sm text-green-600 mt-2">
                  {liveMetrics.recoveryScore >= 80 ? 'Excellent recovery' :
                    liveMetrics.recoveryScore >= 60 ? 'Good recovery' :
                      'Needs improvement'}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Strain & Recovery</h3>
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                      <span className="text-gray-700">Strain</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                      <span className="text-gray-700">Recovery</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {strainRecoveryData.map((day, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="text-xs text-gray-600 w-8 font-medium">{day.date}</div>
                      <div className="flex-1 flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-red-400"></div>
                          <div className="text-xs text-red-600 w-8">{day.strain.toFixed(1)}</div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-green-400"></div>
                          <div className="text-xs text-green-600 w-10">{Math.round(day.recovery)}%</div>
                        </div>
                      </div>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-400 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${day.recovery}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-green-900 mb-2">Recovery Analysis</h4>
                <p className="text-xs text-green-800">
                  Current recovery: {Math.round(liveMetrics.recoveryScore)}%.
                  {liveMetrics.recoveryScore > 80 ? ' Excellent adaptation to workload.' :
                    ' Focus on optimizing rest and recovery.'}
                </p>
              </div>
            </div>
          )

        case 'energy-score':
          return (
            <div className="space-y-6">
              <div className="text-center bg-purple-50 rounded-2xl p-6">
                <div className="text-6xl font-bold text-purple-600 mb-2">
                  {Math.round(liveMetrics.energyScore)}%
                </div>
                <div className="text-lg text-purple-800 font-semibold">Energy Score</div>
                <div className="text-sm text-purple-600 mt-2">
                  {liveMetrics.energyScore >= 80 ? 'High energy levels' :
                    liveMetrics.energyScore >= 60 ? 'Moderate energy' :
                      'Low energy levels'}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Energy Levels</h3>
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                      <span className="text-gray-700">Morning</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                      <span className="text-gray-700">Afternoon</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-purple-300 rounded-full"></div>
                      <span className="text-gray-700">Evening</span>
                    </div>
                  </div>
                </div>

                <div className="h-48 flex items-end space-x-2">
                  {generateHistoricalData(liveMetrics.energyScore).slice(0, 7).map((day, index) => {
                    const seedNum = parseInt(crewMember.id.split('_')[1] || '1') || 1
                    const morningEnergy = Math.max(20, Math.min(90, day.value + (seedNum + index) * 3 % 20 - 10))
                    const afternoonEnergy = Math.max(15, Math.min(85, day.value - (seedNum + index) * 2 % 15))
                    const eveningEnergy = Math.max(10, Math.min(70, day.value - (seedNum + index) * 4 % 25))

                    const totalHeight = 160
                    const morningHeight = (morningEnergy / 100) * (totalHeight / 3)
                    const afternoonHeight = (afternoonEnergy / 100) * (totalHeight / 3)
                    const eveningHeight = (eveningEnergy / 100) * (totalHeight / 3)

                    return (
                      <div key={index} className="flex-1 flex flex-col items-center group">
                        <div className="w-full flex flex-col-reverse" style={{ height: '160px' }}>
                          <div
                            className="w-full bg-purple-300 transition-all duration-300"
                            style={{ height: `${eveningHeight}px` }}
                          ></div>
                          <div
                            className="w-full bg-purple-400 transition-all duration-300"
                            style={{ height: `${afternoonHeight}px` }}
                          ></div>
                          <div
                            className="w-full bg-purple-600 rounded-t-lg transition-all duration-300"
                            style={{ height: `${morningHeight}px` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-600 mt-2 font-medium">
                          {day.timestamp.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-purple-900 mb-2">Energy Analysis</h4>
                <p className="text-xs text-purple-800">
                  Current energy: {Math.round(liveMetrics.energyScore)}%.
                  {liveMetrics.energyScore >= 70 ? ' Consistent performance throughout the day.' :
                    ' Consider optimizing sleep schedule and nutrition.'}
                </p>
              </div>
            </div>
          )

        case 'wellness-score':
          return (
            <div className="space-y-6">
              <div className="text-center bg-blue-50 rounded-2xl p-6">
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="45"
                      stroke="#e5e7eb"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="45"
                      stroke="#2563eb"
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${(liveMetrics.wellnessScore / 100) * 283} 283`}
                      style={{ transition: 'stroke-dasharray 1s ease-in-out' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{Math.round(liveMetrics.wellnessScore)}%</div>
                      <div className="text-xs text-blue-800">Overall</div>
                    </div>
                  </div>
                </div>
                <div className="text-lg text-blue-800 font-semibold">Wellness Score</div>
                <div className="text-sm text-blue-600">
                  {liveMetrics.wellnessScore >= 80 ? 'Excellent health status' :
                    liveMetrics.wellnessScore >= 60 ? 'Good health status' :
                      'Needs improvement'}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Wellness Trend</h3>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-xs text-gray-700">Wellness Score</span>
                  </div>
                </div>

                <div className="h-48 relative">
                  <svg className="w-full h-full" viewBox="0 0 350 180">
                    {/* Grid lines */}
                    {[0, 25, 50, 75, 100].map(y => (
                      <line key={y} x1="30" y1={150 - (y * 1.2)} x2="320" y2={150 - (y * 1.2)} stroke="#f3f4f6" strokeWidth="1" />
                    ))}

                    {/* Y-axis labels */}
                    {[0, 25, 50, 75, 100].map(y => (
                      <text key={y} x="20" y={155 - (y * 1.2)} fill="#6b7280" fontSize="10" textAnchor="end">{y}%</text>
                    ))}

                    {/* X-axis labels */}
                    {generateHistoricalData(liveMetrics.wellnessScore).slice(0, 7).map((point, index) => (
                      <text
                        key={index}
                        x={30 + (index / 6) * 290}
                        y="170"
                        fill="#6b7280"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        {point.timestamp.toLocaleDateString('en-US', { weekday: 'short' })}
                      </text>
                    ))}

                    {/* Wellness line */}
                    <polyline
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2"
                      points={generateHistoricalData(liveMetrics.wellnessScore).slice(0, 7).map((point, index) =>
                        `${30 + (index / 6) * 290},${150 - (point.value * 1.2)}`
                      ).join(' ')}
                    />

                    {/* Data points */}
                    {generateHistoricalData(liveMetrics.wellnessScore).slice(0, 7).map((point, index) => (
                      <circle
                        key={index}
                        cx={30 + (index / 6) * 290}
                        cy={150 - (point.value * 1.2)}
                        r="3"
                        fill="#3b82f6"
                        stroke="#ffffff"
                        strokeWidth="1"
                      />
                    ))}
                  </svg>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">Wellness Analysis</h4>
                <p className="text-xs text-blue-800">
                  Overall score: {Math.round(liveMetrics.wellnessScore)}%.
                  {liveMetrics.wellnessScore >= 80 ? ' Maintaining excellent wellness.' :
                    ' Focus on improving sleep, stress, and recovery.'}
                </p>
              </div>
            </div>
          )

        case 'heart-rate':
          return (
            <div className="space-y-6">
              <div className="text-center bg-red-50 rounded-2xl p-6">
                <div className="text-6xl font-bold text-red-600 mb-2">
                  {Math.round(liveMetrics.liveHeartRate)}
                </div>
                <div className="text-lg text-red-800 font-semibold">Heart Rate (bpm)</div>
                <div className="flex items-center justify-center space-x-2 mt-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-red-600 font-medium">Live</span>
                </div>
                <div className="text-sm text-red-600 mt-2">
                  {liveMetrics.liveHeartRate >= 60 && liveMetrics.liveHeartRate <= 100 ? 'Normal range' :
                    liveMetrics.liveHeartRate < 60 ? 'Below normal' : 'Above normal'}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Heart Rate History</h3>
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-gray-700">Heart Rate</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-green-200 rounded-full"></div>
                      <span className="text-gray-700">Normal (60-100)</span>
                    </div>
                  </div>
                </div>

                <div className="h-48 relative">
                  <svg className="w-full h-full" viewBox="0 0 350 180">
                    {/* Normal range background */}
                    <rect x="30" y={150 - ((100 - 40) / 80) * 120} width="290" height={((100 - 60) / 80) * 120} fill="#dcfce7" opacity="0.5" />

                    {/* Grid lines */}
                    {[40, 60, 80, 100, 120].map(bpm => (
                      <line key={bpm} x1="30" y1={150 - ((bpm - 40) / 80) * 120} x2="320" y2={150 - ((bpm - 40) / 80) * 120} stroke="#f3f4f6" strokeWidth="1" />
                    ))}

                    {/* Y-axis labels */}
                    {[40, 60, 80, 100, 120].map(bpm => (
                      <text key={bpm} x="20" y={155 - ((bpm - 40) / 80) * 120} fill="#6b7280" fontSize="10" textAnchor="end">{bpm}</text>
                    ))}

                    {/* X-axis labels */}
                    {generateHistoricalData(liveMetrics.heartRate, 7).slice(0, 7).map((point, index) => (
                      <text
                        key={index}
                        x={30 + (index / 6) * 290}
                        y="170"
                        fill="#6b7280"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        {point.timestamp.toLocaleDateString('en-US', { weekday: 'short' })}
                      </text>
                    ))}

                    {/* Heart rate line */}
                    <polyline
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                      points={generateHistoricalData(liveMetrics.heartRate, 7).slice(0, 7).map((point, index) => {
                        const heartRate = Math.max(50, Math.min(110, point.value + 10))
                        return `${30 + (index / 6) * 290},${150 - ((heartRate - 40) / 80) * 120}`
                      }).join(' ')}
                    />

                    {/* Data points */}
                    {generateHistoricalData(liveMetrics.heartRate, 7).slice(0, 7).map((point, index) => {
                      const heartRate = Math.max(50, Math.min(110, point.value + 10))
                      return (
                        <circle
                          key={index}
                          cx={30 + (index / 6) * 290}
                          cy={150 - ((heartRate - 40) / 80) * 120}
                          r="3"
                          fill="#ef4444"
                          stroke="#ffffff"
                          strokeWidth="1"
                        />
                      )
                    })}
                  </svg>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-red-900 mb-2">Heart Rate Analysis</h4>
                <p className="text-xs text-red-800">
                  Current rate: {Math.round(liveMetrics.liveHeartRate)} bpm.
                  {liveMetrics.liveHeartRate >= 60 && liveMetrics.liveHeartRate <= 100 ?
                    ' Heart rate is within normal range.' :
                    ' Heart rate is outside normal range.'}
                </p>
              </div>
            </div>
          )

        case 'fatigue-level':
          return (
            <div className="space-y-6">
              <div className="text-center bg-orange-50 rounded-2xl p-6">
                <div className="text-6xl font-bold text-orange-600 mb-2">
                  {Math.round(liveMetrics.fatigueLevel)}%
                </div>
                <div className="text-lg text-orange-800 font-semibold">Fatigue Level</div>
                <div className="text-sm text-orange-600 mt-2">
                  {liveMetrics.fatigueLevel <= 30 ? 'Low fatigue - Optimal' :
                    liveMetrics.fatigueLevel <= 50 ? 'Moderate fatigue' :
                      liveMetrics.fatigueLevel <= 70 ? 'High fatigue' :
                        'Critical fatigue'}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">7-Day Fatigue Heatmap</h3>
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-orange-200 rounded-full"></div>
                      <span className="text-gray-700">Low</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
                      <span className="text-gray-700">Moderate</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-orange-600 rounded-full"></div>
                      <span className="text-gray-700">High</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="grid grid-cols-7 gap-2">
                    {generateHistoricalData(liveMetrics.fatigueLevel, 7).slice(0, 7).map((day, index) => {
                      const getColor = (value: number) => {
                        if (value <= 30) return '#fed7aa'
                        if (value <= 50) return '#fdba74'
                        if (value <= 70) return '#fb923c'
                        return '#ea580c'
                      }

                      return (
                        <div key={index} className="text-center group">
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xs font-bold transition-all duration-300 hover:scale-110 cursor-pointer shadow-sm"
                            style={{
                              backgroundColor: getColor(day.value),
                              color: day.value > 50 ? '#ffffff' : '#1f2937'
                            }}
                          >
                            {Math.round(day.value)}%
                          </div>
                          <div className="text-xs text-gray-600 mt-1 font-medium">
                            {day.timestamp.toLocaleDateString('en-US', { weekday: 'short' })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
                <h4 className="text-sm font-semibold text-orange-900 mb-2">Fatigue Analysis</h4>
                <p className="text-xs text-orange-800">
                  Current fatigue: {Math.round(liveMetrics.fatigueLevel)}%.
                  {liveMetrics.fatigueLevel > 70 ? ' High fatigue detected - rest recommended.' :
                    liveMetrics.fatigueLevel > 50 ? ' Moderate fatigue - monitor closely.' :
                      ' Fatigue levels are optimal.'}
                </p>
              </div>
            </div>
          )

        default:
          return <div>Metric not found</div>
      }
    }

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-3xl flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {metrics.find(m => m.id === metricId)?.label} Details
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6">
            {renderMetricContent()}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Wellness Metrics</h3>
          {realTimeUpdates && (
            <div className="flex items-center space-x-2 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium">Live Updates</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map((metric) => (
            <div
              key={metric.id}
              className={`p-4 rounded-2xl border border-gray-200 transition-all duration-200 ease-in-out ${metric.clickable
                ? 'cursor-pointer hover:border-blue-300 hover:shadow-md hover:bg-blue-50 hover:-translate-y-1'
                : ''
                }`}
              onClick={() => metric.clickable && setSelectedMetric(metric.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <metric.icon className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600">{metric.label}</span>
                  {metric.isLive && (
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  )}
                </div>
                {showTrends && metric.trend && (
                  <div className="text-sm">
                    {getTrendIcon(metric.trend)}
                  </div>
                )}
              </div>

              <div className="mb-2">
                <span className={`text-2xl font-bold ${metric.isHeartRate
                  ? getHeartRateColor(metric.value)
                  : getScoreColor(metric.value, metric.reverse)
                  }`}>
                  {metric.isHeartRate && metric.value === 0 ? '--' : metric.value}
                </span>
                <span className="text-sm text-gray-500 ml-1">{metric.unit}</span>
              </div>

              {!metric.isHeartRate && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor(metric.value, metric.reverse)}`}
                    style={{ width: `${Math.min(metric.value, 100)}%` }}
                  ></div>
                </div>
              )}

              {metric.isHeartRate && metric.value > 0 && (
                <div className="text-xs text-gray-500">
                  {metric.value >= 60 && metric.value <= 90 ? 'Normal' :
                    (metric.value >= 50 && metric.value <= 59) || (metric.value >= 91 && metric.value <= 100) ? 'Moderate' : 'Alert'}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Sleep Duration */}
        <div className="mt-4 p-4 bg-blue-50 rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">Sleep Duration</span>
            <span className="text-lg font-bold text-blue-900">
              {Math.round(6 + (parseInt(crewMember.id.split('_')[1] || '1') % 4))}h
            </span>
          </div>
        </div>

        <div className="mt-2 text-xs text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Metric Detail Modals */}
      {selectedMetric && (
        <MetricDetailModal
          metricId={selectedMetric}
          crewMember={crewMember}
          liveMetrics={liveMetrics}
          onClose={() => setSelectedMetric(null)}
        />
      )}
    </>
  )
}