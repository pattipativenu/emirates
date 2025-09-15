import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { 
  ForecastChart, 
  GateUtilization, 
  TurnaroundEfficiency, 
  TerminalDensityHeatmap,
  AirportSelector
} from '@/components/station'
import { Airport, getAirportByCode, AIRPORTS } from '@/data/airportData'
import { 
  Building2, 
  Users, 
  Shield, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  RefreshCw,
  UserPlus,
  Target,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plane
} from 'lucide-react'
import { Pie, PieChart, Cell, Bar, BarChart, XAxis } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/bar-chart"
import {
  ChartContainer as PieChartContainer,
  ChartTooltip as PieChartTooltip,
  ChartTooltipContent as PieChartTooltipContent,
} from "@/components/ui/pie-chart"

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface StationMetrics {
  congestion: number
  activeGates: number
  totalGates: number
  utilization: number
  congestionChange: number
  avgTurnaroundTime: number
  onTimePerformance: number
}

interface StaffingData {
  category: string
  current: number
  total: number
  efficiency: number
  color: string
  icon: React.ComponentType<{ className?: string }>
}

interface QuickAction {
  action: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  description: string
}

interface HealthMetric {
  label: string
  value: string | number
  unit?: string
  color: string
  bgColor: string
  icon: React.ComponentType<{ className?: string }>
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const generateAirportSpecificMetrics = (airport: Airport): StationMetrics => {
  const totalGates = Object.values(airport.gatesPerTerminal).reduce((a, b) => a + b, 0)
  
  // Airport-specific multipliers for realistic data
  const airportMultipliers = {
    'DXB': { congestion: 1.3, efficiency: 0.95, turnaround: 1.1 },
    'LHR': { congestion: 1.4, efficiency: 0.92, turnaround: 1.2 },
    'JFK': { congestion: 1.35, efficiency: 0.88, turnaround: 1.15 },
    'SIN': { congestion: 0.8, efficiency: 0.98, turnaround: 0.9 },
    'FRA': { congestion: 1.1, efficiency: 0.94, turnaround: 1.0 },
    'SYD': { congestion: 1.0, efficiency: 0.91, turnaround: 1.05 }
  } as const

  const multiplier = airportMultipliers[airport.code as keyof typeof airportMultipliers] || 
    { congestion: 1.0, efficiency: 0.9, turnaround: 1.0 }

  const baseCongestion = Math.floor((Math.random() * 30 + 40) * multiplier.congestion)
  const activeGates = Math.floor(totalGates * (0.8 + Math.random() * 0.15))
  const utilization = Math.floor((activeGates / totalGates) * 100)
  const congestionChange = Math.floor(Math.random() * 10) + 1
  const avgTurnaroundTime = Math.floor((35 + Math.random() * 20) * multiplier.turnaround)
  const onTimePerformance = Math.floor((75 + Math.random() * 20) * multiplier.efficiency)

  return {
    congestion: Math.min(95, Math.max(20, baseCongestion)),
    activeGates,
    totalGates,
    utilization,
    congestionChange,
    avgTurnaroundTime,
    onTimePerformance
  }
}

const generateStaffingData = (airport: Airport): StaffingData[] => {
  const baseStaffing = [
    { category: 'Ground Crew', base: 20, icon: Users, color: 'bg-green-500' },
    { category: 'Gate Agents', base: 15, icon: Building2, color: 'bg-blue-500' },
    { category: 'Security', base: 12, icon: Shield, color: 'bg-purple-500' }
  ]

  // Adjust staffing based on airport size
  const sizeMultiplier = Object.values(airport.gatesPerTerminal).reduce((a, b) => a + b, 0) / 50

  return baseStaffing.map(staff => {
    const total = Math.floor(staff.base * (0.8 + sizeMultiplier * 0.4))
    const current = Math.floor(total * (0.75 + Math.random() * 0.2))
    const efficiency = Math.floor(85 + Math.random() * 15)

    return {
      category: staff.category,
      current,
      total,
      efficiency,
      color: staff.color,
      icon: staff.icon
    }
  })
}

const generateHealthMetrics = (airport: Airport): HealthMetric[] => {
  const efficiency = Math.floor(70 + Math.random() * 25)
  const uptime = Math.floor(90 + Math.random() * 8)
  const alerts = Math.floor(Math.random() * 20) + 5

  return [
    {
      label: 'Overall Efficiency',
      value: efficiency,
      unit: '%',
      color: efficiency > 85 ? 'text-green-600' : efficiency > 70 ? 'text-blue-600' : 'text-orange-600',
      bgColor: efficiency > 85 ? 'bg-green-50' : efficiency > 70 ? 'bg-blue-50' : 'bg-orange-50',
      icon: TrendingUp
    },
    {
      label: 'System Uptime',
      value: uptime,
      unit: '%',
      color: uptime > 95 ? 'text-green-600' : 'text-blue-600',
      bgColor: uptime > 95 ? 'bg-green-50' : 'bg-blue-50',
      icon: CheckCircle2
    },
    {
      label: 'Active Alerts',
      value: alerts,
      color: alerts < 10 ? 'text-green-600' : alerts < 15 ? 'text-orange-600' : 'text-red-600',
      bgColor: alerts < 10 ? 'bg-green-50' : alerts < 15 ? 'bg-orange-50' : 'bg-red-50',
      icon: AlertCircle
    }
  ]
}

// ============================================================================
// COMPONENTS
// ============================================================================

const StatusCard: React.FC<{
  title: string
  value: string | number
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}> = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-2">
      <div className="text-sm font-medium text-gray-600">{title}</div>
      <Icon className={`w-4 h-4 ${color}`} />
    </div>
    <div className={`text-2xl font-bold mb-1 ${color.replace('text-', 'text-').replace('500', '600')}`}>
      {value}
    </div>
    <div className="text-xs text-gray-500">{subtitle}</div>
  </div>
)

const QuickActionButton: React.FC<{
  action: QuickAction
  isProcessing: boolean
  onClick: () => void
}> = ({ action, isProcessing, onClick }) => {
  const IconComponent = action.icon
  return (
    <button
      onClick={onClick}
      disabled={isProcessing}
      className={`${action.color} p-4 rounded-xl flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium shadow-sm hover:shadow-lg transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2`}
      title={action.description}
    >
      <IconComponent className="w-5 h-5" />
      <span className="font-semibold">
        {isProcessing ? 'Processing...' : action.action}
      </span>
    </button>
  )
}

const StaffingCard: React.FC<{ staff: StaffingData }> = ({ staff }) => {
  const IconComponent = staff.icon
  const utilizationPercentage = (staff.current / staff.total) * 100
  
  return (
    <div className="text-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
      <div className="flex items-center justify-center mb-3">
        <IconComponent className="w-5 h-5 text-gray-600 mr-2" />
        <div className="text-sm font-medium text-gray-600">{staff.category}</div>
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-3">
        {staff.current}/{staff.total}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-3">
        <div 
          className={`${staff.color} h-2.5 rounded-full transition-all duration-500`}
          style={{ width: `${utilizationPercentage}%` }}
        />
      </div>
      <div className="text-xs text-gray-600">
        Efficiency: <span className="font-semibold">{staff.efficiency}%</span>
      </div>
    </div>
  )
}

const HealthMetricCard: React.FC<{ metric: HealthMetric }> = ({ metric }) => {
  const IconComponent = metric.icon
  return (
    <div className={`text-center p-4 ${metric.bgColor} rounded-xl hover:shadow-sm transition-shadow`}>
      <div className="flex items-center justify-center mb-2">
        <IconComponent className={`w-5 h-5 ${metric.color} mr-2`} />
        <div className={`text-2xl font-bold ${metric.color}`}>
          {metric.value}{metric.unit}
        </div>
      </div>
      <div className={`text-sm font-medium ${metric.color.replace('600', '800')}`}>
        {metric.label}
      </div>
    </div>
  )
}

// ============================================================================
// CHART COMPONENTS
// ============================================================================

// Optimized Pie Chart Component
const PieChartComponent = React.memo<{ 
  title: string, 
  icon: React.ComponentType<{ className?: string }>, 
  data: Array<{ name: string; value: number; fill: string }>,
  config: ChartConfig 
}>(({ title, icon: Icon, data, config }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
        <Icon className="w-5 h-5 mr-2 text-gray-600" />
        {title}
      </h3>
      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
    </div>
    
    <PieChartContainer config={config} className="h-48 w-full mb-6">
      <PieChart>
        <PieChartTooltip
          cursor={false}
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const data = payload[0]
              return (
                <div className="bg-gray-900 text-white border border-gray-700 rounded-lg shadow-xl px-3 py-2">
                  <div className="flex items-center space-x-2 mb-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.payload.fill }}></div>
                    <span className="font-medium">{data.name}</span>
                  </div>
                  <div className="text-lg font-bold">{data.value}%</div>
                </div>
              )
            }
            return null
          }}
        />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={85} paddingAngle={3}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
      </PieChart>
    </PieChartContainer>

    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: item.fill }}></div>
            <span className="text-sm font-medium text-gray-700">{item.name}</span>
          </div>
          <span className="text-sm font-bold text-gray-900">{item.value}%</span>
        </div>
      ))}
    </div>
  </div>
))

// Resource Utilization Chart
const ResourceUtilizationChart = React.memo(() => {
  const data = [
    { name: 'Ground Crew', value: 85, fill: '#10b981' },
    { name: 'Gate Agents', value: 72, fill: '#3b82f6' },
    { name: 'Security', value: 68, fill: '#8b5cf6' }
  ]
  
  const config = {
    "Ground Crew": { label: "Ground Crew", color: "#10b981" },
    "Gate Agents": { label: "Gate Agents", color: "#3b82f6" },
    "Security": { label: "Security", color: "#8b5cf6" }
  } satisfies ChartConfig

  return <PieChartComponent title="Resource Allocation" icon={Users} data={data} config={config} />
})

// Station Health Chart
const StationHealthChart = React.memo(() => {
  const data = [
    { name: 'Efficiency', value: 85, fill: '#f59e0b' },
    { name: 'Uptime', value: 92, fill: '#ef4444' },
    { name: 'Response Time', value: 78, fill: '#06b6d4' }
  ]
  
  const config = {
    "Efficiency": { label: "Efficiency", color: "#f59e0b" },
    "Uptime": { label: "Uptime", color: "#ef4444" },
    "Response Time": { label: "Response Time", color: "#06b6d4" }
  } satisfies ChartConfig

  return <PieChartComponent title="Station Health" icon={Activity} data={data} config={config} />
})

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function StationOpsPage() {
  // Debug: Log available airports
  console.log('Available airports:', AIRPORTS.length)
  console.log('First few airports:', AIRPORTS.slice(0, 3).map(a => `${a.code} - ${a.name} (${a.country})`))

  // State management
  const [selectedAction, setSelectedAction] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [selectedAirport, setSelectedAirport] = useState<Airport>(() => {
    const defaultAirport = getAirportByCode('DXB')
    if (defaultAirport) {
      console.log('Initial airport loaded:', defaultAirport.code, defaultAirport.name)
      return defaultAirport
    }
    
    // Fallback to first airport if DXB not found
    const firstAirport = AIRPORTS[0]
    console.log('Using fallback airport:', firstAirport.code, firstAirport.name)
    return firstAirport
  })

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Calculate airport-specific metrics
  const stationMetrics = useMemo(() => 
    generateAirportSpecificMetrics(selectedAirport), 
    [selectedAirport]
  )

  const staffingData = useMemo(() => 
    generateStaffingData(selectedAirport), 
    [selectedAirport]
  )

  const healthMetrics = useMemo(() => 
    generateHealthMetrics(selectedAirport), 
    [selectedAirport]
  )

  // Optimized quick actions with proper text visibility
  const quickActions: QuickAction[] = useMemo(() => [
    { action: 'Re-assign Gate', icon: RefreshCw, color: 'bg-transparent border-2 border-gray-300 text-black hover:bg-red-600 hover:border-red-600 hover:text-white active:bg-red-700 transition-all duration-200', description: 'Reassign aircraft to available gates' },
    { action: 'Backup Staff', icon: UserPlus, color: 'bg-transparent border-2 border-gray-300 text-black hover:bg-red-600 hover:border-red-600 hover:text-white active:bg-red-700 transition-all duration-200', description: 'Deploy additional ground crew' },
    { action: 'Run Simulation', icon: Target, color: 'bg-transparent border-2 border-gray-300 text-black hover:bg-red-600 hover:border-red-600 hover:text-white active:bg-red-700 transition-all duration-200', description: 'Test operational scenarios' },
    { action: 'Escalate Alert', icon: AlertTriangle, color: 'bg-transparent border-2 border-gray-300 text-black hover:bg-red-600 hover:border-red-600 hover:text-white active:bg-red-700 transition-all duration-200', description: 'Notify operations management' }
  ], [])

  // Event handlers
  const handleInterventionAction = useCallback((action: string) => {
    setSelectedAction(action)
    setTimeout(() => {
      setSelectedAction(null)
      // In a real app, this would show a proper notification
      alert(`${action} has been initiated successfully!`)
    }, 1500)
  }, [])

  const handleAirportChange = useCallback((airport: Airport) => {
    console.log('StationOpsPage: Airport changed to:', airport.code, airport.name, airport.country)
    setSelectedAirport(airport)
    
    // Force a re-render by updating a timestamp
    setCurrentTime(new Date())
  }, [])

  // Format current time
  const formattedTime = useMemo(() => 
    currentTime.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }), [currentTime]
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-white">
      {/* Professional Header with Enhanced Design */}
      <header className="bg-white/95 backdrop-blur-xl border-b border-gray-200/50 shadow-lg sticky top-0 z-50">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-red-600 via-red-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-xl">
                  <Building2 className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Station Operations
                </h1>
                <div className="flex items-center space-x-3 text-sm text-gray-600 mt-2">
                  <div className="flex items-center space-x-1 bg-gray-100 px-2 py-1 rounded-lg">
                    <Plane className="w-3 h-3 text-red-600" />
                    <span className="font-medium">{selectedAirport.name} ({selectedAirport.code})</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <span>{selectedAirport.city}, {selectedAirport.country}</span>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span className="font-mono text-xs">{formattedTime}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <AirportSelector selectedAirport={selectedAirport} onAirportChange={handleAirportChange} />
              
              <div className="flex items-center space-x-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 px-4 py-3 rounded-2xl text-sm font-medium shadow-sm border border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-sm"></div>
                <span>Systems Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8 space-y-8">
        {/* Top Row - Forecast and Quick Overview */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <ForecastChart selectedAirport={selectedAirport} />
          
          <div className="space-y-6">
            {/* Current Status Cards */}
            <div className="grid grid-cols-2 gap-4">
              <StatusCard
                title="Current Congestion"
                value={`${stationMetrics.congestion}%`}
                subtitle={`↑ ${stationMetrics.congestionChange}% from last hour`}
                icon={Activity}
                color="text-blue-500"
              />
              <StatusCard
                title="Active Gates"
                value={`${stationMetrics.activeGates}/${stationMetrics.totalGates}`}
                subtitle={`${stationMetrics.utilization}% utilization`}
                icon={Building2}
                color="text-green-500"
              />
            </div>
            
            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <StatusCard
                title="Avg Turnaround"
                value={`${stationMetrics.avgTurnaroundTime}m`}
                subtitle="Target: 35-45 minutes"
                icon={RefreshCw}
                color="text-purple-500"
              />
              <StatusCard
                title="On-Time Performance"
                value={`${stationMetrics.onTimePerformance}%`}
                subtitle="Last 24 hours"
                icon={TrendingUp}
                color="text-orange-500"
              />
            </div>
            
            {/* Enhanced Quick Actions */}
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center mr-3 shadow-sm">
                    <Target className="w-4 h-4 text-white" />
                  </div>
                  Quick Actions
                </h3>
                <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                  {quickActions.length} actions available
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {quickActions.map((action, index) => (
                  <QuickActionButton
                    key={index}
                    action={action}
                    isProcessing={selectedAction === action.action}
                    onClick={() => handleInterventionAction(action.action)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Gate Utilization - Full Width */}
        <GateUtilization selectedAirport={selectedAirport} />

        {/* Middle Row - Turnaround Efficiency */}
        <TurnaroundEfficiency selectedAirport={selectedAirport} />

        {/* Terminal Density Heatmap */}
        <TerminalDensityHeatmap selectedAirport={selectedAirport} />

        {/* Bottom Row - Analytics Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ResourceUtilizationChart />
          <StationHealthChart />
        </div>
      </main>
    </div>
  )
}