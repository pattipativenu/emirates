import React, { useState } from 'react'
import { type AirportData } from '@/services/crewSupabaseService'

interface Props {
  airport: AirportData
}

const CHART_DATA = [
  { hour: '06:00', boarding: 320, connecting: 180, satisfaction: 85 },
  { hour: '09:00', boarding: 480, connecting: 220, satisfaction: 78 },
  { hour: '12:00', boarding: 580, connecting: 340, satisfaction: 82 },
  { hour: '15:00', boarding: 650, connecting: 420, satisfaction: 88 },
  { hour: '18:00', boarding: 590, connecting: 380, satisfaction: 75 },
  { hour: '21:00', boarding: 420, connecting: 240, satisfaction: 90 }
]

const FLOW_TYPES = [
  { key: 'arrivals', label: 'Arrivals', color: 'blue' },
  { key: 'departures', label: 'Departures', color: 'purple' },
  { key: 'transit', label: 'Transit', color: 'indigo' },
  { key: 'total', label: 'Total', color: 'gray' }
] as const

const CHART_COLORS = [
  { key: 'boarding', color: 'bg-blue-600', label: 'Boarding' },
  { key: 'connecting', color: 'bg-cyan-500', label: 'Connecting' },
  { key: 'satisfaction', color: 'bg-yellow-500', label: 'Satisfaction' }
] as const

const FlowCard = React.memo<{ type: typeof FLOW_TYPES[number]; value: number }>(({ type, value }) => (
  <div className={`text-center p-2 bg-${type.color}-50 rounded`}>
    <div className={`text-lg font-bold text-${type.color}-600`}>{value.toLocaleString()}</div>
    <div className={`text-xs text-${type.color}-700`}>{type.label}</div>
  </div>
))

const ChartBar = React.memo<{ 
  data: typeof CHART_DATA[number]; 
  isSelected: boolean; 
  onSelect: (hour: string) => void 
}>(({ data, isSelected, onSelect }) => {
  const maxValue = 700
  const heights = {
    boarding: Math.max((data.boarding / maxValue) * 100, 20),
    connecting: Math.max((data.connecting / maxValue) * 100, 15),
    satisfaction: Math.max((data.satisfaction / 100) * 50, 10)
  }

  return (
    <div className="flex flex-col items-center space-y-1 flex-1 cursor-pointer" onClick={() => onSelect(data.hour)}>
      <div className="flex items-end space-x-1 w-full justify-center">
        {CHART_COLORS.map(({ key, color }) => (
          <div
            key={key}
            className={`w-4 ${color} rounded-t transition-all duration-300 hover:opacity-80 ${
              isSelected ? 'ring-2 ring-blue-300' : ''
            }`}
            style={{ height: `${heights[key as keyof typeof heights]}px` }}
          />
        ))}
      </div>
      <div className={`text-xs font-medium ${isSelected ? 'text-blue-600' : 'text-gray-600'}`}>
        {data.hour}
      </div>
    </div>
  )
})

export const PassengerFlowChart = React.memo<Props>(({ airport }) => {
  const [selectedHour, setSelectedHour] = useState('06:00')
  const selectedData = CHART_DATA.find(d => d.hour === selectedHour) || CHART_DATA[0]

  return (
    <div className="mb-4">
      <div className="mb-4">
        <h5 className="text-sm font-medium text-gray-700 mb-2">Passenger Flow Summary</h5>
        <div className="grid grid-cols-4 gap-3">
          {FLOW_TYPES.map(type => (
            <FlowCard key={type.key} type={type} value={airport.passengerFlow[type.key]} />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h5 className="text-sm font-medium text-gray-700">Hourly Passenger Flow</h5>
        <div className="flex items-center space-x-4 text-xs">
          {CHART_COLORS.map(({ color, label }) => (
            <div key={label} className="flex items-center space-x-1">
              <div className={`w-3 h-3 ${color} rounded`} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-end justify-between h-32 space-x-2">
          {CHART_DATA.map(data => (
            <ChartBar 
              key={data.hour} 
              data={data} 
              isSelected={data.hour === selectedHour} 
              onSelect={setSelectedHour} 
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-2 px-2">
          {['0', '200', '400', '600', '800'].map(label => <span key={label}>{label}</span>)}
        </div>
      </div>

      <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-gray-900">{selectedData.hour}</div>
          <div className="flex items-center space-x-4 text-sm">
            {CHART_COLORS.map(({ color, label }) => (
              <div key={label} className="flex items-center space-x-1">
                <div className={`w-2 h-2 ${color} rounded`} />
                <span className={`text-${color.split('-')[1]}-600 font-medium`}>
                  {label.toLowerCase()}: {selectedData[label.toLowerCase() as keyof typeof selectedData]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
})

PassengerFlowChart.displayName = 'PassengerFlowChart'