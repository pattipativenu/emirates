import React, { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

interface HealthData {
  name: string
  value: number
  percentage: number
  color: string
}

export const StationHealthChart = React.memo(() => {
  const [healthData, setHealthData] = useState<HealthData[]>([])

  useEffect(() => {
    const generateHealthData = () => {
      const onTarget = Math.floor(Math.random() * 10) + 75 // 75-84
      const watch = Math.floor(Math.random() * 8) + 12 // 12-19
      const atRisk = Math.floor(Math.random() * 5) + 3 // 3-7
      
      const total = onTarget + watch + atRisk
      
      return [
        {
          name: 'On Target',
          value: onTarget,
          percentage: Math.round((onTarget / total) * 100),
          color: '#10b981'
        },
        {
          name: 'Watch',
          value: watch,
          percentage: Math.round((watch / total) * 100),
          color: '#f59e0b'
        },
        {
          name: 'At Risk',
          value: atRisk,
          percentage: Math.round((atRisk / total) * 100),
          color: '#ef4444'
        }
      ]
    }

    setHealthData(generateHealthData())
    
    // Update every 1 hour
    const interval = setInterval(() => {
      setHealthData(generateHealthData())
    }, 3600000)
    
    return () => clearInterval(interval)
  }, [])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-2xl shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">Count: {data.value}</p>
          <p className="text-sm text-gray-600">Percentage: {data.percentage}%</p>
        </div>
      )
    }
    return null
  }

  const overallHealth = healthData.find(item => item.name === 'On Target')?.percentage || 0

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Station Health</h3>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-600 font-medium">Live Updates</span>
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={healthData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {healthData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="space-y-2 mt-4">
        {healthData.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: item.color }}></div>
              <span className="text-sm font-medium text-gray-700">{item.name}</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {item.percentage}% ({item.value})
            </span>
          </div>
        ))}
      </div>
      
      {/* Overall Health Score */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{overallHealth}%</div>
          <div className="text-sm text-gray-600">Overall Health</div>
        </div>
      </div>
    </div>
  )
})