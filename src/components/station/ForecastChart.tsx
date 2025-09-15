import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Airport } from '@/data/airportData'

interface ForecastData {
  time: string
  congestion: number
  predictedDelay: number
  hour: number
}

interface ForecastChartProps {
  selectedAirport: Airport
}

export const ForecastChart = React.memo(({ selectedAirport }: ForecastChartProps) => {
  const [forecastData, setForecastData] = useState<ForecastData[]>([])

  useEffect(() => {
    const generateForecastData = () => {
      const data: ForecastData[] = []
      const currentHour = new Date().getHours()
      
      // Airport-specific base values
      const airportMultiplier = selectedAirport.code === 'DXB' ? 1.3 : 
                               selectedAirport.code === 'LHR' ? 1.2 :
                               selectedAirport.code === 'JFK' ? 1.25 :
                               selectedAirport.code === 'SIN' ? 1.1 : 1.0
      
      for (let i = 0; i < 4; i++) {
        const hour = (currentHour + i) % 24
        const timeString = `${hour.toString().padStart(2, '0')}:00`
        
        // Generate realistic congestion and delay patterns based on airport
        let congestion = (40 + Math.sin((hour - 6) * Math.PI / 12) * 30 + Math.random() * 10) * airportMultiplier
        let predictedDelay = congestion * 0.8 + Math.random() * 15
        
        // Peak hours adjustment
        if (hour >= 6 && hour <= 9 || hour >= 18 && hour <= 22) {
          congestion += 20 * airportMultiplier
          predictedDelay += 10 * airportMultiplier
        }
        
        // Regional adjustments
        if (selectedAirport.region === 'UAE' || selectedAirport.region === 'Singapore') {
          congestion *= 0.9 // Better infrastructure
          predictedDelay *= 0.85
        }
        
        congestion = Math.max(10, Math.min(95, congestion))
        predictedDelay = Math.max(5, Math.min(90, predictedDelay))
        
        data.push({
          time: timeString,
          congestion: Math.round(congestion),
          predictedDelay: Math.round(predictedDelay),
          hour
        })
      }
      return data
    }

    setForecastData(generateForecastData())
    
    // Update every 1 hour as requested
    const interval = setInterval(() => {
      setForecastData(generateForecastData())
    }, 3600000) // 1 hour = 3600000ms
    
    return () => clearInterval(interval)
  }, [selectedAirport])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-xl shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{`Time: ${label}`}</p>
          <p className="text-sm text-blue-600">
            {`Congestion: ${payload[0].value}%`}
          </p>
          <p className="text-sm text-red-600">
            {`Predicted Delay: ${payload[1].value}%`}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">4-Hour Forecast</h3>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-600 font-medium">Live Updates</span>
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={forecastData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis 
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="congestion" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
              name="Congestion"
            />
            <Line 
              type="monotone" 
              dataKey="predictedDelay" 
              stroke="#ef4444" 
              strokeWidth={3}
              dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#ef4444', strokeWidth: 2 }}
              name="Predicted Delay"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span className="text-gray-700">Congestion Level</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className="text-gray-700">Predicted Delays</span>
        </div>
      </div>
    </div>
  )
})