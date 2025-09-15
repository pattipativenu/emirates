import { useEffect } from 'react'
import { globalMetrics } from '@/store/globalMetrics'
import { Bar, BarChart, XAxis } from "recharts"
import { Pie, PieChart, Cell } from "recharts"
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

// Types
interface ResourceItem {
  name: string
  percentage: number
  total: number
  active: number
  color: string
  icon: string
}

interface PassengerFlowItem {
  time: string
  boarding: number
  connecting: number
  satisfaction: number
  total: number
}

interface FuelEfficiencyItem {
  model: string
  actual: number
  target: number
  efficiency: number
  routes: number
  co2: number
  status: 'excellent' | 'good' | 'needs-improvement'
}

// Static data
const RESOURCE_DATA: ResourceItem[] = [
  { name: 'Aircraft', percentage: 85, total: 156, active: 133, color: '#1e40af', icon: '✈️' },
  { name: 'Gates', percentage: 72, total: 42, active: 30, color: '#06b6d4', icon: '🚪' },
  { name: 'Ground Equipment', percentage: 68, total: 89, active: 61, color: '#9ca3af', icon: '🚛' }
]

// Pie chart data format
const PIE_CHART_DATA = RESOURCE_DATA.map(item => ({
  name: item.name,
  value: item.percentage,
  fill: item.color
}))

// Chart configuration for resource utilization pie chart
const resourceUtilizationChartConfig = {
  Aircraft: {
    label: "Aircraft",
    color: "#1e40af",
  },
  Gates: {
    label: "Gates",
    color: "#06b6d4",
  },
  "Ground Equipment": {
    label: "Ground Equipment",
    color: "#9ca3af",
  },
} satisfies ChartConfig

const PASSENGER_FLOW_DATA: PassengerFlowItem[] = [
  { time: '06:00', boarding: 320, connecting: 180, satisfaction: 95, total: 595 },
  { time: '09:00', boarding: 480, connecting: 250, satisfaction: 110, total: 840 },
  { time: '12:00', boarding: 580, connecting: 350, satisfaction: 120, total: 1050 },
  { time: '15:00', boarding: 680, connecting: 420, satisfaction: 100, total: 1200 },
  { time: '18:00', boarding: 590, connecting: 380, satisfaction: 105, total: 1075 },
  { time: '21:00', boarding: 420, connecting: 240, satisfaction: 85, total: 745 }
]

// Chart configuration for passenger flow
const passengerFlowChartConfig = {
  boarding: {
    label: "Boarding",
    color: "#1e40af",
  },
  connecting: {
    label: "Connecting", 
    color: "#06b6d4",
  },
  satisfaction: {
    label: "Satisfaction",
    color: "#eab308",
  },
} satisfies ChartConfig

// Chart configuration for fuel efficiency
const fuelEfficiencyChartConfig = {
  actual: {
    label: "Actual",
    color: "#3b82f6",
  },
  target: {
    label: "Target",
    color: "#ef4444",
  },
} satisfies ChartConfig

const FUEL_EFFICIENCY_DATA: FuelEfficiencyItem[] = [
  { model: '737-700', actual: 3.2, target: 3.0, efficiency: 94, routes: 12, co2: 11.8, status: 'good' },
  { model: '737-800', actual: 3.8, target: 3.5, efficiency: 92, routes: 18, co2: 12.4, status: 'good' },
  { model: '737-MAX9', actual: 2.9, target: 2.8, efficiency: 96, routes: 24, co2: 9.2, status: 'excellent' }
]

// Professional Pie Chart Component using Recharts
const ResourceUtilizationPieChart = ({ data }: { data: typeof PIE_CHART_DATA }) => (
  <div className="mb-6">
    <PieChartContainer config={resourceUtilizationChartConfig} className="h-48 w-full">
      <PieChart>
        <PieChartTooltip
          cursor={false}
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const data = payload[0]
              return (
                <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: data.payload.fill }}
                    ></div>
                    <span className="font-medium text-gray-900">{data.name}</span>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mt-1">
                    {data.value}%
                  </div>
                </div>
              )
            }
            return null
          }}
        />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={40}
          outerRadius={80}
          paddingAngle={2}
        >
          {data.map((entry: any, index: number) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
      </PieChart>
    </PieChartContainer>
  </div>
)

// Professional Bar Chart Component for Passenger Flow
const PassengerFlowBarChart = ({ data }: { data: PassengerFlowItem[] }) => (
  <div className="mb-4">
    <ChartContainer config={passengerFlowChartConfig} className="h-48 w-full">
      <BarChart accessibilityLayer data={data}>
        <XAxis
          dataKey="time"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          className="text-xs"
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent 
              hideLabel={false}
              className="bg-white border border-gray-200 rounded-lg shadow-lg"
            />
          }
        />
        <Bar
          dataKey="boarding"
          stackId="a"
          fill="var(--color-boarding)"
          radius={[0, 0, 0, 0]}
        />
        <Bar
          dataKey="connecting"
          stackId="a"
          fill="var(--color-connecting)"
          radius={[0, 0, 0, 0]}
        />
        <Bar
          dataKey="satisfaction"
          stackId="a"
          fill="var(--color-satisfaction)"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  </div>
)

// Professional Bar Chart Component for Fuel Efficiency
const FuelEfficiencyBarChart = ({ data }: { data: FuelEfficiencyItem[] }) => (
  <div className="mb-4">
    <ChartContainer config={fuelEfficiencyChartConfig} className="h-40 w-full">
      <BarChart accessibilityLayer data={data}>
        <XAxis
          dataKey="model"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          className="text-xs"
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent 
              hideLabel={false}
              className="bg-white border border-gray-200 rounded-lg shadow-lg"
            />
          }
        />
        <Bar
          dataKey="actual"
          fill="var(--color-actual)"
          radius={[4, 4, 0, 0]}
          barSize={30}
        />
        <Bar
          dataKey="target"
          fill="var(--color-target)"
          radius={[4, 4, 0, 0]}
          barSize={30}
        />
      </BarChart>
    </ChartContainer>
  </div>
)



// Main Component
export function MetricsGrid() {
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      // Future: Update component when metrics change
    })
    return unsubscribe
  }, [])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Resource Utilization Card - Using Professional Pie Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 h-96 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Resource Utilization</h3>
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <ResourceUtilizationPieChart data={PIE_CHART_DATA} />

        {/* Legend without percentages - percentages shown only on hover */}
        <div className="space-y-2">
          {RESOURCE_DATA.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-sm text-gray-700">{item.name}</span>
              </div>
              <span className="text-xs text-gray-500">{item.active}/{item.total}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Passenger Flow Card - Using Professional Bar Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 h-96 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Passenger Flow</h3>
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>

        <PassengerFlowBarChart data={PASSENGER_FLOW_DATA} />

        {/* Legend matching screenshot */}
        <div className="flex items-center justify-center space-x-6 text-sm mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-800 rounded-sm"></div>
            <span className="text-gray-700">boarding</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-cyan-400 rounded-sm"></div>
            <span className="text-gray-700">connecting</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-sm"></div>
            <span className="text-gray-700">satisfaction</span>
          </div>
        </div>
      </div>

      {/* Fuel Efficiency Card - Using Professional Bar Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 h-96 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Fuel Efficiency</h3>
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        {/* Key Metrics matching screenshot */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="text-center bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3">
            <div className="text-xl font-bold text-blue-900">3.97</div>
            <div className="text-xs text-blue-600">Avg gal/mile</div>
          </div>
          <div className="text-center bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3">
            <div className="text-xl font-bold text-red-900">-2.5%</div>
            <div className="text-xs text-red-600">YoY change</div>
          </div>
          <div className="text-center bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3">
            <div className="text-xl font-bold text-green-900">12.1</div>
            <div className="text-xs text-green-600">CO2 (metric tons)</div>
          </div>
        </div>

        <FuelEfficiencyBarChart data={FUEL_EFFICIENCY_DATA} />

        {/* Legend matching screenshot */}
        <div className="flex items-center justify-center space-x-6 text-sm mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-600 rounded-sm"></div>
            <span className="text-gray-700">actual</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
            <span className="text-gray-700">target</span>
          </div>
        </div>
      </div>
    </div>
  )
}