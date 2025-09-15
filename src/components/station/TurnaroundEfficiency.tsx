import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Airport } from '@/data/airportData'

interface Props {
  selectedAirport: Airport
}

interface GroundTimeData {
  range: string
  flights: number
  percentage: number
  avgTime: number
}

const TIME_RANGES = [
  { range: '<30', min: 15, max: 29 },
  { range: '30-45', min: 30, max: 45 },
  { range: '45-60', min: 45, max: 60 },
  { range: '60-90', min: 60, max: 90 },
  { range: '90+', min: 90, max: 120 }
] as const

const AIRPORT_MULTIPLIERS = {
  SIN: 1.2, DXB: 1.15, LHR: 0.9, JFK: 0.85
} as const

const MetricCard = React.memo<{ value: string; label: string; color: string }>(({ value, label, color }) => (
  <div className={`text-center p-4 bg-${color}-50 rounded-xl`}>
    <div className={`text-2xl font-bold text-${color}-600`}>{value}</div>
    <div className={`text-sm text-${color}-800`}>{label}</div>
  </div>
))

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  const data = payload[0].payload
  return (
    <div className="bg-white p-4 border border-gray-200 rounded-xl shadow-lg">
      <p className="text-sm font-semibold text-gray-900">Time Range: {label} minutes</p>
      <p className="text-sm text-blue-600">Flights: {data.flights}</p>
      <p className="text-sm text-green-600">Percentage: {data.percentage}%</p>
      <p className="text-sm text-purple-600">Avg Time: {data.avgTime} min</p>
    </div>
  )
}

export const TurnaroundEfficiency = React.memo<Props>(({ selectedAirport }) => {
  const [groundTimeData, setGroundTimeData] = useState<GroundTimeData[]>([])

  useEffect(() => {
    const generateData = () => {
      const multiplier = AIRPORT_MULTIPLIERS[selectedAirport.code as keyof typeof AIRPORT_MULTIPLIERS] ?? 1.0
      
      return TIME_RANGES.map(({ range, min, max }) => ({
        range,
        flights: Math.floor((Math.floor(Math.random() * 50) + 10) * multiplier),
        percentage: Math.floor(Math.random() * 30) + 10,
        avgTime: Math.floor(Math.random() * (max - min)) + min
      }))
    }

    setGroundTimeData(generateData())
    const interval = setInterval(() => setGroundTimeData(generateData()), 3600000)
    return () => clearInterval(interval)
  }, [selectedAirport])

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Turnaround Efficiency</h3>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-600 font-medium">Live Updates</span>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        <MetricCard value="42 min" label="Average Turnaround" color="blue" />
        <MetricCard value="85%" label="On-Time Performance" color="green" />
        <MetricCard value="18 min" label="Peak Delay" color="orange" />
      </div>

      <div className="mb-6">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Ground Time Distribution</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={groundTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="range" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                label={{ value: 'Ground Time (minutes)', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                label={{ value: 'Number of Flights', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
              <Bar dataKey="flights" fill="#3b82f6" radius={[4, 4, 0, 0]} style={{ cursor: 'pointer' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
})

TurnaroundEfficiency.displayName = 'TurnaroundEfficiency'