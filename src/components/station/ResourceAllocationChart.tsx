import React, { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

interface ResourceData {
  name: string
  value: number
  total: number
  percentage: number
  color: string
}

export const ResourceAllocationChart = React.memo(() => {
  const [resourceData, setResourceData] = useState<ResourceData[]>([])

  useEffect(() => {
    const generateResourceData = () => {
      const groundCrewTotal = 20
      const gateAgentsTotal = 15
      const securityTotal = 10
      
      const groundCrewCurrent = Math.floor(Math.random() * 3) + 17 // 17-19
      const gateAgentsCurrent = Math.floor(Math.random() * 3) + 13 // 13-15
      const securityCurrent = Math.floor(Math.random() * 2) + 9 // 9-10
      
      const total = groundCrewCurrent + gateAgentsCurrent + securityCurrent
      
      return [
        {
          name: 'Ground Crew',
          value: groundCrewCurrent,
          total: groundCrewTotal,
          percentage: Math.round((groundCrewCurrent / total) * 100),
          color: '#10b981'
        },
        {
          name: 'Gate Agents',
          value: gateAgentsCurrent,
          total: gateAgentsTotal,
          percentage: Math.round((gateAgentsCurrent / total) * 100),
          color: '#3b82f6'
        },
        {
          name: 'Security',
          value: securityCurrent,
          total: securityTotal,
          percentage: Math.round((securityCurrent / total) * 100),
          color: '#8b5cf6'
        }
      ]
    }

    setResourceData(generateResourceData())
    
    // Update every 1 hour
    const interval = setInterval(() => {
      setResourceData(generateResourceData())
    }, 3600000)
    
    return () => clearInterval(interval)
  }, [])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-xl shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">Active: {data.value}/{data.total}</p>
          <p className="text-sm text-gray-600">Percentage: {data.percentage}%</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Resource Allocation</h3>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-600 font-medium">Live Updates</span>
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={resourceData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {resourceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="space-y-2 mt-4">
        {resourceData.map((item, index) => (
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
    </div>
  )
})