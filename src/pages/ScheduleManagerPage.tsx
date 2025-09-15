import { useState } from 'react'
import { WeatherWidget } from '@/components/weather'
import { Globe } from '@/components/ui/globe'
import { ProfessionalHeader } from '@/components/common'
import { Calendar, ArrowRight, X, MapPin, TrendingUp, Monitor } from 'lucide-react'

interface FlightRoute {
  flightNumber: string
  route: string
  scheduledDeparture: string
  scheduledArrival: string
  status: 'on-time' | 'delayed'
  delay?: number
  actualDeparture?: string
  actualArrival?: string
  gate: string
}

interface CostImpact {
  totalCost: number
  crewCosts: number
  fuelHolding: number
  passengerCompensation: number
  groundOperations: number
  costPerMinute: number
}

// Utility functions
const addMinutesToTime = (timeStr: string, minutesToAdd: number): string => {
  const [time, period] = timeStr.split(' ')
  const [hours, minutes] = time.split(':').map(Number)
  let totalHours = hours

  if (period === 'PM' && hours !== 12) totalHours += 12
  if (period === 'AM' && hours === 12) totalHours = 0

  const totalMinutes = totalHours * 60 + minutes + minutesToAdd
  const newHours = Math.floor(totalMinutes / 60) % 24
  const newMinutes = totalMinutes % 60

  const displayHours = newHours === 0 ? 12 : newHours > 12 ? newHours - 12 : newHours
  const newPeriod = newHours < 12 ? 'AM' : 'PM'

  return `${displayHours}:${String(newMinutes).padStart(2, '0')} ${newPeriod}`
}

const timeToMinutes = (timeStr: string) => {
  const [time, period] = timeStr.split(' ')
  const [hours, minutes] = time.split(':').map(Number)
  let totalHours = hours

  if (period === 'PM' && hours !== 12) totalHours += 12
  if (period === 'AM' && hours === 12) totalHours = 0

  const minutesFrom6AM = (totalHours - 6) * 60 + minutes
  return Math.max(0, minutesFrom6AM)
}

const calculateCostImpact = (flight: FlightRoute | null): CostImpact => {
  if (!flight || flight.status === 'on-time') {
    return {
      totalCost: 0,
      crewCosts: 0,
      fuelHolding: 0,
      passengerCompensation: 0,
      groundOperations: 0,
      costPerMinute: 0
    }
  }

  const delay = flight.delay || 0
  const costPerMinute = 99
  const crewCosts = delay * 26.7
  const fuelHolding = delay * 17.8
  const passengerCompensation = delay * 33.3
  const groundOperations = delay * 11.1
  const totalCost = crewCosts + fuelHolding + passengerCompensation + groundOperations

  return {
    totalCost: Math.round(totalCost),
    crewCosts: Math.round(crewCosts),
    fuelHolding: Math.round(fuelHolding),
    passengerCompensation: Math.round(passengerCompensation),
    groundOperations: Math.round(groundOperations),
    costPerMinute
  }
}

// Generate sample flight data
const generateFlightRoutes = (): FlightRoute[] => {
  const routes = [
    { flightNumber: 'EK1234', route: 'LAX → SFO', scheduledDeparture: '8:00 AM', scheduledArrival: '9:30 AM', status: 'delayed' as const, delay: 45 },
    { flightNumber: 'EK5678', route: 'SFO → DEN', scheduledDeparture: '10:00 AM', scheduledArrival: '1:30 PM', status: 'delayed' as const, delay: 30 },
    { flightNumber: 'EK9012', route: 'DEN → ORD', scheduledDeparture: '2:00 PM', scheduledArrival: '4:30 PM', status: 'on-time' as const },
    { flightNumber: 'EK3456', route: 'ORD → JFK', scheduledDeparture: '5:00 PM', scheduledArrival: '7:30 PM', status: 'delayed' as const, delay: 60 },
    { flightNumber: 'EK7890', route: 'JFK → MIA', scheduledDeparture: '8:00 PM', scheduledArrival: '11:00 PM', status: 'delayed' as const, delay: 25 }
  ]

  return routes.map(route => ({
    ...route,
    actualDeparture: route.status === 'delayed' && route.delay ?
      addMinutesToTime(route.scheduledDeparture, route.delay) :
      route.scheduledDeparture,
    actualArrival: route.status === 'delayed' && route.delay ?
      addMinutesToTime(route.scheduledArrival, route.delay) :
      route.scheduledArrival,
    gate: ['A12', 'B8', 'C15', 'D22', 'E5'][Math.floor(Math.random() * 5)]
  }))
}

// Timeline Component
const FlightTimeline = ({ 
  routes, 
  onFlightClick 
}: { 
  routes: FlightRoute[]
  onFlightClick: (flight: FlightRoute) => void 
}) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
    <div className="px-6 py-3 border-b border-gray-200">
      <div className="flex items-center space-x-3">
        <TrendingUp className="w-4 h-4 text-gray-600" />
        <div>
          <h3 className="text-base font-semibold text-gray-900">Planned vs. Actual Timeline</h3>
          <p className="text-xs text-gray-500">Flight schedule comparison</p>
        </div>
      </div>
    </div>
    <div className="p-4">
      <div className="flex justify-between text-xs text-gray-400 mb-3 px-1">
        {['6AM', '8AM', '10AM', '12PM', '2PM', '4PM', '6PM', '8PM', '10PM'].map(time => (
          <span key={time}>{time}</span>
        ))}
      </div>
      <div className="space-y-3">
        {routes.map((route) => {
          const scheduledStartMinutes = timeToMinutes(route.scheduledDeparture)
          const scheduledEndMinutes = timeToMinutes(route.scheduledArrival)
          const actualStartMinutes = route.actualDeparture ? timeToMinutes(route.actualDeparture) : scheduledStartMinutes
          const actualEndMinutes = route.actualArrival ? timeToMinutes(route.actualArrival) : scheduledEndMinutes
          const totalMinutes = 16 * 60

          return (
            <div key={route.flightNumber} className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900 text-sm w-14">{route.flightNumber}</span>
                  <span className="text-xs text-gray-600">{route.route}</span>
                </div>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                  route.status === 'on-time' ? 'bg-green-100 text-green-800' :
                  route.status === 'delayed' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {route.status === 'delayed' ? `delayed ${route.delay}m` : route.status}
                </span>
              </div>

              <div
                className="relative h-8 bg-gray-50 rounded border cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => onFlightClick(route)}
              >
                <div className="absolute inset-0 flex">
                  {[...Array(9)].map((_, i) => (
                    <div key={i} className="flex-1 border-r border-gray-200 last:border-r-0"></div>
                  ))}
                </div>

                <div className="absolute top-0.5 left-0 h-3 flex items-center w-full">
                  <div
                    className="h-2.5 bg-blue-200 rounded-sm flex items-center justify-center"
                    style={{
                      marginLeft: `${(scheduledStartMinutes / totalMinutes) * 100}%`,
                      width: `${((scheduledEndMinutes - scheduledStartMinutes) / totalMinutes) * 100}%`
                    }}
                  >
                    <span className="text-xs text-blue-800 font-medium">Scheduled</span>
                  </div>
                </div>

                <div className="absolute bottom-0.5 left-0 h-3 flex items-center w-full">
                  <div
                    className={`h-2.5 rounded-sm flex items-center justify-center ${
                      route.status === 'delayed' ? 'bg-red-400' : 'bg-green-400'
                    }`}
                    style={{
                      marginLeft: `${(actualStartMinutes / totalMinutes) * 100}%`,
                      width: `${((actualEndMinutes - actualStartMinutes) / totalMinutes) * 100}%`
                    }}
                  >
                    <span className="text-xs text-white font-medium">
                      {route.status === 'delayed' ? 'Actual' : 'On-time'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Scheduled: {route.scheduledDeparture} - {route.scheduledArrival}</span>
                {route.actualDeparture && route.actualArrival && route.status === 'delayed' && (
                  <span>Actual: {route.actualDeparture} - {route.actualArrival}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  </div>
)

// Cost Impact Component
const CostImpactEstimator = ({ selectedFlight }: { selectedFlight: FlightRoute | null }) => {
  const costData = calculateCostImpact(selectedFlight)

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-center space-x-2 mb-4">
        <svg className="w-4 h-4 text-gray-400 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
        <h3 className="text-lg font-semibold text-gray-900">Cost Impact Estimator</h3>
      </div>

      {selectedFlight ? (
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Total Estimated Cost</div>
            <div className="text-3xl font-bold text-gray-900">
              ${costData.totalCost.toLocaleString()}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Cost Breakdown</h4>
            <div className="space-y-3">
              {[
                { label: 'Crew Costs', value: costData.crewCosts },
                { label: 'Fuel Holding', value: costData.fuelHolding },
                { label: 'Passenger Compensation', value: costData.passengerCompensation },
                { label: 'Ground Operations', value: costData.groundOperations }
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.label}</span>
                  <span className="text-sm font-medium text-gray-900">
                    ${item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-900">Cost per Minute of Delay</span>
              <span className="text-lg font-bold text-gray-900">
                ${costData.costPerMinute}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-4">
            <svg className="w-12 h-12 mx-auto opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-500">Select a flight to view cost impact</p>
        </div>
      )}
    </div>
  )
}

// Schedule Adjustment Panel
const ScheduleAdjustment = ({ selectedFlight }: { selectedFlight: FlightRoute | null }) => (
  <div>
    <div className="flex items-center space-x-2 mb-4">
      <Calendar className="w-4 h-4 text-gray-600" />
      <h3 className="text-lg font-semibold text-gray-900">Adjust Schedule</h3>
    </div>

    {selectedFlight ? (
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="text-xl font-bold text-gray-900 mb-3">{selectedFlight.flightNumber}</div>
          <div className="flex items-center justify-between text-base">
            <span className="font-medium text-gray-700">{selectedFlight.route.split(' → ')[0]}</span>
            <ArrowRight className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-700">{selectedFlight.route.split(' → ')[1]}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-900 mb-2">Shift Departure</label>
            <input
              type="text"
              placeholder="Minutes"
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-900 mb-2">Shift Arrival</label>
            <input
              type="text"
              placeholder="Minutes"
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-500 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-900 mb-2">Reassign Gate</label>
          <input
            type="text"
            defaultValue={selectedFlight.gate}
            className="w-full px-3 py-2 border-2 border-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium text-gray-700 text-sm"
          />
        </div>

        <div className="space-y-3">
          <button className="w-full flex items-center justify-center space-x-2 py-3 px-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-900 font-medium text-sm">
            <MapPin className="w-4 h-4" />
            <span>Recommend Gate Change</span>
          </button>

          <button className="w-full bg-blue-600 text-white py-3 px-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm shadow-lg">
            Apply Changes
          </button>

          <button className="w-full flex items-center justify-center space-x-2 py-3 px-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-900 font-medium text-sm">
            <Monitor className="w-4 h-4" />
            <span>Push to Simulation</span>
          </button>
        </div>
      </div>
    ) : (
      <div className="text-center py-8">
        <div className="text-gray-400 mb-4">
          <svg className="w-12 h-12 mx-auto opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">Select a flight to adjust its schedule</p>
      </div>
    )}
  </div>
)

export function ScheduleManagerPage() {
  const [showWeatherPanel, setShowWeatherPanel] = useState(false)
  const [selectedFlightData, setSelectedFlightData] = useState<FlightRoute | null>(null)
  
  const flightRoutes = generateFlightRoutes()

  const handleFlightClick = (flight: FlightRoute) => {
    setSelectedFlightData(flight)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-white">
      <ProfessionalHeader
        title="Schedule Manager"
        subtitle="Manage flight schedules and timeline optimization"
        icon={Calendar}
        iconGradient="from-blue-600 via-blue-500 to-indigo-500"
      >
        <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span>Filters</span>
        </button>
        <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
          All Hubs
        </button>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Today
        </button>
        <button
          onClick={() => setShowWeatherPanel(!showWeatherPanel)}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
            showWeatherPanel
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
          <span>Weather</span>
        </button>
      </ProfessionalHeader>

      <div className="flex">
        <main className="flex-1 p-8 space-y-8">
          <FlightTimeline routes={flightRoutes} onFlightClick={handleFlightClick} />

          <div className="grid grid-cols-2 gap-6">
            {/* Global Network Impact Map */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-4">
                <svg className="w-4 h-4 text-gray-400 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900">Global Network Impact</h3>
              </div>

              <div className="relative h-64 bg-gradient-to-b from-gray-50 to-white rounded-lg overflow-hidden border border-gray-100">
                <Globe className="top-8" />
                <div className="absolute top-4 left-4 bg-white bg-opacity-90 rounded-lg p-3 text-gray-800 shadow-sm border border-gray-200">
                  <div className="text-xs font-medium mb-2 text-gray-900">Network Status</div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Medium Impact: 9 routes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <CostImpactEstimator selectedFlight={selectedFlightData} />
          </div>
        </main>

        {/* Right Panel */}
        <div className="w-80 bg-white border-l border-gray-200 p-6 space-y-6">
          {/* Schedule Variance Dashboard */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <svg className="w-4 h-4 text-gray-400 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900">Schedule Variance Dashboard</h3>
            </div>

            <div className="space-y-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">On-Time Performance</div>
                <div className="text-3xl font-bold text-blue-600">68%</div>
              </div>

              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Average Delay</div>
                <div className="text-3xl font-bold text-orange-600">24 min</div>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Top Delayed Routes</h4>
              <div className="space-y-2">
                {[
                  { route: 'DXB→JFK', delay: '120 min' },
                  { route: 'DXB→CDG', delay: '120 min' },
                  { route: 'DXB→LAX', delay: '120 min' },
                  { route: 'DXB→LHR', delay: '60 min' },
                  { route: 'DXB→SYD', delay: '0 min' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{item.route}</span>
                    <span className="text-orange-600 font-medium">{item.delay}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <svg className="w-4 h-4 text-yellow-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span className="text-sm font-medium text-yellow-800">Downtime Impact</span>
              </div>
              <div className="text-xs text-yellow-700">7 flights affected by current delays</div>
            </div>
          </div>

          <ScheduleAdjustment selectedFlight={selectedFlightData} />
        </div>
      </div>

      {/* Weather Panel */}
      {showWeatherPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Weather Operations Center</h2>
                <button
                  onClick={() => setShowWeatherPanel(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {['DXB', 'LHR', 'JFK', 'SYD', 'CDG', 'LAX'].map(code => (
                  <WeatherWidget key={code} airportCode={code} showForecast={true} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}