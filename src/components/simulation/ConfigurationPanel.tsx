import React from 'react'
import { Users, Plane, Clock, MapPin } from 'lucide-react'
import { SimulationSetup } from '@/types/simulation'

interface ConfigurationPanelProps {
  setup: SimulationSetup
  onSetupChange: (setup: SimulationSetup) => void
}

export const ConfigurationPanel = React.memo(({ setup, onSetupChange }: ConfigurationPanelProps) => {
  const updateSetup = (section: keyof SimulationSetup, field: string, value: any) => {
    onSetupChange({
      ...setup,
      [section]: {
        ...setup[section],
        [field]: value
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Crew Configuration */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-4">
          <Users className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Crew Configuration</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-gray-600">Total Crew</label>
            <input
              type="number"
              value={setup.crew.totalCrew}
              onChange={(e) => updateSetup('crew', 'totalCrew', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Available</label>
            <input
              type="number"
              value={setup.crew.availableCrew}
              onChange={(e) => updateSetup('crew', 'availableCrew', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Fatigue Threshold (%)</label>
            <input
              type="number"
              value={setup.crew.fatigueThreshold}
              onChange={(e) => updateSetup('crew', 'fatigueThreshold', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Compliance Level</label>
            <select
              value={setup.crew.complianceLevel}
              onChange={(e) => updateSetup('crew', 'complianceLevel', e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Aircraft Configuration */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-4">
          <Plane className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Aircraft Configuration</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-gray-600">Total Aircraft</label>
            <input
              type="number"
              value={setup.aircraft.totalAircraft}
              onChange={(e) => updateSetup('aircraft', 'totalAircraft', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Available</label>
            <input
              type="number"
              value={setup.aircraft.availableAircraft}
              onChange={(e) => updateSetup('aircraft', 'availableAircraft', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Maintenance Scheduled</label>
            <input
              type="number"
              value={setup.aircraft.maintenanceScheduled}
              onChange={(e) => updateSetup('aircraft', 'maintenanceScheduled', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Utilization Target (%)</label>
            <input
              type="number"
              value={setup.aircraft.utilizationTarget}
              onChange={(e) => updateSetup('aircraft', 'utilizationTarget', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Schedule Configuration */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-4">
          <Clock className="w-5 h-5 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">Schedule Configuration</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm text-gray-600">Total Flights</label>
            <input
              type="number"
              value={setup.schedule.totalFlights}
              onChange={(e) => updateSetup('schedule', 'totalFlights', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Peak Hours</label>
            <input
              type="text"
              value={setup.schedule.peakHours}
              onChange={(e) => updateSetup('schedule', 'peakHours', e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Buffer Time (min)</label>
            <input
              type="number"
              value={setup.schedule.bufferTime}
              onChange={(e) => updateSetup('schedule', 'bufferTime', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Station Configuration */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-4">
          <MapPin className="w-5 h-5 text-red-600" />
          <h3 className="text-lg font-semibold text-gray-900">Station Configuration</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-gray-600">Gates</label>
            <input
              type="number"
              value={setup.station.gates}
              onChange={(e) => updateSetup('station', 'gates', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Ground Crew</label>
            <input
              type="number"
              value={setup.station.groundCrew}
              onChange={(e) => updateSetup('station', 'groundCrew', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Capacity (%)</label>
            <input
              type="number"
              value={setup.station.capacity}
              onChange={(e) => updateSetup('station', 'capacity', parseInt(e.target.value))}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Weather</label>
            <select
              value={setup.station.weatherConditions}
              onChange={(e) => updateSetup('station', 'weatherConditions', e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="Clear">Clear</option>
              <option value="Cloudy">Cloudy</option>
              <option value="Rain">Rain</option>
              <option value="Storm">Storm</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
})