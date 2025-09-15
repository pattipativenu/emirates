import React, { useState, useEffect, useMemo } from 'react'
import { Clock, AlertTriangle, Plane, MapPin, Settings, Play, FileText, Navigation, Users, Fuel, Wrench, UserCheck, ChevronDown, ChevronUp, TrendingUp, Calendar } from 'lucide-react'
import { ProfessionalHeader } from '@/components/common'

interface Aircraft {
  tailNumber: string
  type: string
  status: 'In Air' | 'On Ground' | 'AOG' | 'Delayed' | 'Maintenance'
  location: string
  nextFlight: string
  route?: string
  timeInAir?: string
  eta?: string
  maintenanceStatus: 'No Maintenance Flags' | 'Scheduled' | 'Required'
  reassignmentEligibility: 'Available for reassignment' | 'Not Available'
  alerts?: Array<{
    id: string
    type: 'High' | 'Medium' | 'Low'
    message: string
    location: string
    timeAgo: string
  }>
}

interface TurnaroundActivity {
  name: string
  icon: React.ReactNode
  startTime: string
  endTime: string
  duration: number
  status: 'completed' | 'in-progress' | 'pending'
  progress: number
}

interface TurnaroundTimeline {
  aircraftTail: string
  estimatedTotal: string
  actualTotal: string
  activities: TurnaroundActivity[]
}

interface LiveMetrics {
  operationalRate: number
  onTimePerformance: number
  fleetUtilization: number
  maintenanceCompliance: number
  avgTurnaroundTime: string
  groundAvailability: number
}

interface FlightRoute {
  flightNumber: string
  route: string
  scheduledDeparture: string
  scheduledArrival: string
  actualDeparture?: string
  actualArrival?: string
  status: 'on-time' | 'delayed' | 'cancelled'
  delay?: number
}

// Data generation utilities
const generateAircraftData = (): Aircraft[] => {
  const tailNumbers = ['N12345', 'N54321', 'N78901', 'N24680', 'N13579', 'N97531', 'N86420', 'N75319', 'N11223', 'N44556', 'N77889', 'N99001']
  const types = ['Boeing 737-800', 'Airbus A320', 'Boeing 787-9', 'Airbus A350', 'Boeing 777-300ER', 'Airbus A380']
  const statuses: Aircraft['status'][] = ['In Air', 'On Ground', 'AOG', 'Delayed', 'Maintenance']
  const locations = ['Over Atlantic', 'Paris (CDG)', 'Chicago (ORD)', 'London (LHR)', 'Dubai (DXB)', 'New York (JFK)', 'Los Angeles (LAX)', 'Frankfurt (FRA)']
  const flights = ['EK456', 'EK321', 'EK789', 'EK203', 'EK405', 'EK123', 'EK456', 'EK789']

  return tailNumbers.map((tail) => ({
    tailNumber: tail,
    type: types[Math.floor(Math.random() * types.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    location: locations[Math.floor(Math.random() * locations.length)],
    nextFlight: Math.random() > 0.2 ? flights[Math.floor(Math.random() * flights.length)] : 'No flight scheduled',
    route: Math.random() > 0.5 ? locations[Math.floor(Math.random() * locations.length)] : undefined,
    timeInAir: Math.random() > 0.5 ? `${Math.floor(Math.random() * 8) + 1}h ${Math.floor(Math.random() * 60)}m` : undefined,
    maintenanceStatus: Math.random() > 0.7 ? 'Required' : Math.random() > 0.5 ? 'Scheduled' : 'No Maintenance Flags',
    reassignmentEligibility: Math.random() > 0.3 ? 'Available for reassignment' : 'Not Available',
    alerts: Math.random() > 0.7 ? [
      {
        id: tail,
        type: ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)] as 'High' | 'Medium' | 'Low',
        message: ['APU Fault Code A320-BL', 'Excessive Vibration', 'Routine Check Due'][Math.floor(Math.random() * 3)],
        location: locations[Math.floor(Math.random() * locations.length)],
        timeAgo: `${Math.floor(Math.random() * 12) + 1}h ago`
      }
    ] : undefined
  }))
}

// Helper function to convert time string to minutes from 6 AM
const timeToMinutes = (timeStr: string): number => {
  const [time, period] = timeStr.split(' ')
  const [hours, minutes] = time.split(':').map(Number)
  let totalHours = hours

  if (period === 'PM' && hours !== 12) totalHours += 12
  if (period === 'AM' && hours === 12) totalHours = 0

  // Convert to minutes from 6 AM (6 AM = 0 minutes)
  const minutesFrom6AM = (totalHours - 6) * 60 + minutes
  return Math.max(0, minutesFrom6AM) // Ensure non-negative
}

// Helper function to add minutes to a time string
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
      route.scheduledArrival
  }))
}

const generateTurnaroundTimeline = (aircraftTail: string): TurnaroundTimeline => {
  const activities: TurnaroundActivity[] = [
    {
      name: 'Deboarding',
      icon: <Users className="w-4 h-4" />,
      startTime: '12:45',
      endTime: '13:00',
      duration: 15,
      status: 'completed',
      progress: 100
    },
    {
      name: 'Refueling',
      icon: <Fuel className="w-4 h-4" />,
      startTime: '13:00',
      endTime: '13:15',
      duration: 15,
      status: 'in-progress',
      progress: 60
    },
    {
      name: 'Cleaning',
      icon: <Wrench className="w-4 h-4" />,
      startTime: '13:15',
      endTime: '13:30',
      duration: 15,
      status: 'pending',
      progress: 0
    },
    {
      name: 'Boarding',
      icon: <UserCheck className="w-4 h-4" />,
      startTime: '13:30',
      endTime: '13:45',
      duration: 15,
      status: 'pending',
      progress: 0
    }
  ]

  return {
    aircraftTail,
    estimatedTotal: '1h 00m',
    actualTotal: '0h 45m',
    activities
  }
}

const generateLiveMetrics = (): LiveMetrics => ({
  operationalRate: Math.floor(Math.random() * 30) + 20, // 20-50%
  onTimePerformance: Math.floor(Math.random() * 25) + 70, // 70-95%
  fleetUtilization: Math.floor(Math.random() * 40) + 30, // 30-70%
  maintenanceCompliance: Math.floor(Math.random() * 10) + 90, // 90-100%
  avgTurnaroundTime: `${Math.floor(Math.random() * 30) + 35}min`, // 35-65min
  groundAvailability: Math.floor(Math.random() * 30) + 40 // 40-70%
})

const MAINTENANCE_ALERTS = [
  { id: 'N12345', type: 'High' as const, message: 'APU Fault Code A320-BL', location: 'LAX', timeAgo: '2h ago' },
  { id: 'N67890', type: 'Medium' as const, message: 'Excessive Vibration', location: 'DFW', timeAgo: '4h ago' },
  { id: 'N54321', type: 'Low' as const, message: 'Routine Check Due', location: 'ORD', timeAgo: '6h ago' }
]

export function AircraftTrackerPage() {
  const [aircraftData, setAircraftData] = useState<Aircraft[]>([])
  const [selectedAircraft, setSelectedAircraft] = useState<Aircraft | null>(null)
  const [liveMetrics, setLiveMetrics] = useState<LiveMetrics>(generateLiveMetrics())
  const [turnaroundTimeline, setTurnaroundTimeline] = useState<TurnaroundTimeline | null>(null)
  const [flightRoutes, setFlightRoutes] = useState<FlightRoute[]>([])
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [showAllAircraft, setShowAllAircraft] = useState(false)

  // Memoized calculations
  const displayedAircraft = useMemo(() => {
    return showAllAircraft ? aircraftData : aircraftData.slice(0, 4)
  }, [aircraftData, showAllAircraft])

  const remainingAircraftCount = useMemo(() => {
    return Math.max(0, aircraftData.length - 4)
  }, [aircraftData.length])

  // Initialize data
  useEffect(() => {
    const initialData = generateAircraftData()
    const initialRoutes = generateFlightRoutes()
    setAircraftData(initialData)
    setFlightRoutes(initialRoutes)
    setSelectedAircraft(initialData[0])
  }, [])

  // Live updates every hour
  useEffect(() => {
    const updateData = () => {
      setAircraftData(generateAircraftData())
      setLiveMetrics(generateLiveMetrics())
      setFlightRoutes(generateFlightRoutes())
      setLastUpdate(new Date())
    }

    updateData()
    const interval = setInterval(updateData, 3600000) // 1 hour
    return () => clearInterval(interval)
  }, [])

  // Update turnaround timeline when aircraft selection changes
  useEffect(() => {
    if (selectedAircraft && selectedAircraft.status === 'On Ground') {
      setTurnaroundTimeline(generateTurnaroundTimeline(selectedAircraft.tailNumber))
    } else {
      setTurnaroundTimeline(null)
    }
  }, [selectedAircraft])

  // Action handlers
  const handleReassignAircraft = () => {
    if (!selectedAircraft) return
    alert(`Reassigning aircraft ${selectedAircraft.tailNumber}...`)
  }

  const handlePushToSimulation = () => {
    if (!selectedAircraft) return
    alert(`Pushing ${selectedAircraft.tailNumber} to simulation environment...`)
  }

  const handleMarkAOG = () => {
    if (!selectedAircraft) return
    const updatedData = aircraftData.map(aircraft =>
      aircraft.tailNumber === selectedAircraft.tailNumber
        ? { ...aircraft, status: 'AOG' as const, reassignmentEligibility: 'Not Available' as const }
        : aircraft
    )
    setAircraftData(updatedData)
    setSelectedAircraft({ ...selectedAircraft, status: 'AOG', reassignmentEligibility: 'Not Available' })
    alert(`Aircraft ${selectedAircraft.tailNumber} marked as AOG (Aircraft on Ground)`)
  }

  const handleAddMaintenanceLog = () => {
    if (!selectedAircraft) return
    alert(`Opening maintenance log for ${selectedAircraft.tailNumber}...`)
  }

  const handleCenterOnMap = () => {
    if (!selectedAircraft) return
    alert(`Centering map on ${selectedAircraft.tailNumber} at ${selectedAircraft.location}...`)
  }

  // Utility functions
  const getStatusColor = (status: Aircraft['status']) => {
    const colors = {
      'In Air': 'bg-blue-100 text-blue-800',
      'On Ground': 'bg-green-100 text-green-800',
      'AOG': 'bg-red-100 text-red-800',
      'Delayed': 'bg-yellow-100 text-yellow-800',
      'Maintenance': 'bg-purple-100 text-purple-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getAlertColor = (type: 'High' | 'Medium' | 'Low') => {
    const colors = {
      'High': 'bg-red-100 text-red-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Low': 'bg-blue-100 text-blue-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-white">
      <ProfessionalHeader
        title="Aircraft Tracker"
        subtitle="Real-time fleet monitoring and maintenance tracking"
        icon={Plane}
        iconGradient="from-sky-600 via-blue-500 to-indigo-500"
      >
        <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          Filter
        </button>
        <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          Time Range
        </button>
      </ProfessionalHeader>

      {/* Metrics Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs text-gray-500">
            Last updated: {lastUpdate.toLocaleTimeString()} • Next update: {new Date(lastUpdate.getTime() + 3600000).toLocaleTimeString()}
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-600 font-medium">Live Updates</span>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-8">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{liveMetrics.operationalRate}%</div>
              <div className="text-sm text-gray-600">Operational Rate</div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{liveMetrics.onTimePerformance}%</div>
              <div className="text-sm text-gray-600">On-Time Performance</div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Settings className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{liveMetrics.fleetUtilization}%</div>
              <div className="text-sm text-gray-600">Fleet Utilization</div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Settings className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{liveMetrics.maintenanceCompliance}%</div>
              <div className="text-sm text-gray-600">Maintenance Compliance</div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-600">{liveMetrics.avgTurnaroundTime}</div>
              <div className="text-sm text-gray-600">Avg Turnaround Time</div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">{liveMetrics.groundAvailability}%</div>
              <div className="text-sm text-gray-600">Ground Availability</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Aircraft Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Plane className="w-5 h-5 text-gray-600" />
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Aircraft Status</h2>
                    <p className="text-sm text-gray-500">Real-time fleet monitoring</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-medium">Live</span>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tail Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Flight</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {displayedAircraft.map((aircraft) => (
                    <tr
                      key={aircraft.tailNumber}
                      className={`hover:bg-gray-50 cursor-pointer transition-all duration-200 ${selectedAircraft?.tailNumber === aircraft.tailNumber ? 'bg-gray-50 border-l-4 border-gray-400' : ''
                        }`}
                      onClick={() => setSelectedAircraft(aircraft)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-gray-900">{aircraft.tailNumber}</span>
                          {aircraft.alerts && (
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {aircraft.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getStatusColor(aircraft.status)}`}>
                          {aircraft.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{aircraft.location}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {aircraft.nextFlight}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!showAllAircraft && remainingAircraftCount > 0 && (
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => setShowAllAircraft(true)}
                  className="w-full flex items-center justify-center space-x-2 py-2 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded transition-all duration-200"
                >
                  <ChevronDown className="w-4 h-4" />
                  <span>Show {remainingAircraftCount} More Aircraft</span>
                </button>
              </div>
            )}
            {showAllAircraft && aircraftData.length > 4 && (
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => setShowAllAircraft(false)}
                  className="w-full flex items-center justify-center space-x-2 py-2 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded transition-all duration-200"
                >
                  <ChevronUp className="w-4 h-4" />
                  <span>Show Less</span>
                </button>
              </div>
            )}
          </div>

          {/* Planned vs. Actual Timeline - Compact Design */}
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
              {/* Time axis */}
              <div className="flex justify-between text-xs text-gray-400 mb-3 px-1">
                <span>6AM</span>
                <span>8AM</span>
                <span>10AM</span>
                <span>12PM</span>
                <span>2PM</span>
                <span>4PM</span>
                <span>6PM</span>
                <span>8PM</span>
                <span>10PM</span>
              </div>

              <div className="space-y-3">
                {flightRoutes.map((route) => {
                  const scheduledStartMinutes = timeToMinutes(route.scheduledDeparture)
                  const scheduledEndMinutes = timeToMinutes(route.scheduledArrival)
                  const actualStartMinutes = route.actualDeparture ? timeToMinutes(route.actualDeparture) : scheduledStartMinutes
                  const actualEndMinutes = route.actualArrival ? timeToMinutes(route.actualArrival) : scheduledEndMinutes

                  // 16 hours from 6AM to 10PM = 960 minutes
                  const totalMinutes = 16 * 60

                  return (
                    <div key={route.flightNumber} className="relative">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900 text-sm w-14">{route.flightNumber}</span>
                          <span className="text-xs text-gray-600">{route.route}</span>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${route.status === 'on-time' ? 'bg-green-100 text-green-800' :
                          route.status === 'delayed' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                          {route.status === 'delayed' ? `delayed ${route.delay}m` : route.status}
                        </span>
                      </div>

                      {/* Timeline visualization */}
                      <div className="relative h-8 bg-gray-50 rounded border">
                        {/* Time grid lines */}
                        <div className="absolute inset-0 flex">
                          {[...Array(9)].map((_, i) => (
                            <div key={i} className="flex-1 border-r border-gray-200 last:border-r-0"></div>
                          ))}
                        </div>

                        {/* Scheduled timeline */}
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

                        {/* Actual timeline */}
                        <div className="absolute bottom-0.5 left-0 h-3 flex items-center w-full">
                          <div
                            className={`h-2.5 rounded-sm flex items-center justify-center ${route.status === 'delayed' ? 'bg-red-400' : 'bg-green-400'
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

          {/* Bottom Section - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Turnaround Timeline */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Turnaround Timeline</h3>
                    <p className="text-sm text-gray-500">Ground operations progress</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                {turnaroundTimeline ? (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      {turnaroundTimeline.activities.map((activity) => (
                        <div key={activity.name} className="flex items-center space-x-4">
                          <div className="flex items-center space-x-3 w-32">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${activity.status === 'completed' ? 'bg-gray-50 text-gray-600 border-gray-200' :
                              activity.status === 'in-progress' ? 'bg-gray-100 text-gray-700 border-gray-300' :
                                'bg-gray-50 text-gray-400 border-gray-200'
                              }`}>
                              {activity.icon}
                            </div>
                            <span className="text-sm font-medium text-gray-900">{activity.name}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs text-gray-500">{activity.startTime} - {activity.endTime}</span>
                              <span className="text-xs text-gray-600 font-medium">{activity.progress}%</span>
                            </div>
                            <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-500 rounded-full ${activity.status === 'completed' ? 'bg-gray-600' :
                                  activity.status === 'in-progress' ? 'bg-gray-500' :
                                    'bg-gray-300'
                                  }`}
                                style={{ width: `${activity.progress}%` }}
                              />
                              {activity.status === 'in-progress' && (
                                <div className="absolute inset-0 bg-gray-400 opacity-30 animate-pulse rounded-full" />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">{turnaroundTimeline.estimatedTotal}</div>
                        <div className="text-xs text-gray-500">Estimated</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">{turnaroundTimeline.actualTotal}</div>
                        <div className="text-xs text-gray-500">Actual</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">Select Grounded Aircraft</p>
                    <p className="text-sm">Choose an aircraft with "On Ground" status to view turnaround timeline</p>
                  </div>
                )}
              </div>
            </div>

            {/* AOG & Maintenance Alerts */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5 text-gray-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">AOG & Maintenance Alerts</h3>
                      <p className="text-sm text-gray-500">Critical maintenance issues</p>
                    </div>
                  </div>
                  <span className="bg-gray-100 text-gray-800 text-sm font-medium px-3 py-1 rounded">
                    {MAINTENANCE_ALERTS.length}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {MAINTENANCE_ALERTS.map((alert) => (
                    <div key={alert.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-all duration-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Plane className="w-4 h-4 text-gray-500" />
                          <span className="font-semibold text-gray-900">{alert.id}</span>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getAlertColor(alert.type)}`}>
                          {alert.type}
                        </span>
                      </div>
                      <div className="flex items-start space-x-2 mb-3">
                        <Settings className="w-4 h-4 text-gray-500 mt-0.5" />
                        <span className="text-sm text-gray-700">{alert.message}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-1 text-gray-500">
                          <MapPin className="w-3 h-3" />
                          <span>{alert.location}</span>
                        </div>
                        <span className="text-gray-500">{alert.timeAgo}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Aircraft Status */}
        <div className="w-80 bg-white border-l border-gray-200">
          {selectedAircraft ? (
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <Plane className="w-5 h-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Aircraft Details</h3>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getStatusColor(selectedAircraft.status)}`}>
                    {selectedAircraft.status}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Aircraft Info */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-xl font-semibold text-gray-900 mb-1">{selectedAircraft.tailNumber}</h4>
                  <p className="text-gray-600">{selectedAircraft.type}</p>
                  {selectedAircraft.alerts && (
                    <div className="mt-2 flex items-center space-x-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-red-600">Active Alerts</span>
                    </div>
                  )}
                </div>

                {/* Route Info */}
                {selectedAircraft.route && (
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Navigation className="w-4 h-4 mr-2" />
                      Flight Information
                    </h5>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">En Route: {selectedAircraft.route}</span>
                      </div>
                      {selectedAircraft.timeInAir && (
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">Time in Air: {selectedAircraft.timeInAir}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Next Assignment */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Next Assignment
                  </h5>
                  <div className="space-y-2">
                    <div className="font-semibold text-gray-900">{selectedAircraft.nextFlight}</div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">{selectedAircraft.location}</span>
                    </div>
                    {selectedAircraft.eta && (
                      <div className="text-sm text-gray-600">ETA: {selectedAircraft.eta}</div>
                    )}
                  </div>
                </div>

                {/* Status Grid */}
                <div className="grid grid-cols-1 gap-4">
                  {/* Maintenance Status */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Maintenance Status</h5>
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${selectedAircraft.maintenanceStatus === 'No Maintenance Flags' ? 'bg-green-500' :
                        selectedAircraft.maintenanceStatus === 'Scheduled' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                      <span className={`text-sm ${selectedAircraft.maintenanceStatus === 'No Maintenance Flags' ? 'text-green-600' :
                        selectedAircraft.maintenanceStatus === 'Scheduled' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                        {selectedAircraft.maintenanceStatus}
                      </span>
                    </div>
                  </div>

                  {/* Reassignment Eligibility */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Reassignment Status</h5>
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${selectedAircraft.reassignmentEligibility === 'Available for reassignment' ? 'bg-green-500' : 'bg-red-500'
                        }`}></div>
                      <span className={`text-sm ${selectedAircraft.reassignmentEligibility === 'Available for reassignment' ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {selectedAircraft.reassignmentEligibility}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-4 flex items-center">
                    <Settings className="w-4 h-4 mr-2" />
                    Quick Actions
                  </h5>
                  <div className="space-y-2">
                    <button
                      onClick={handleReassignAircraft}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-all duration-200"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Reassign Aircraft</span>
                    </button>
                    <button
                      onClick={handlePushToSimulation}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-all duration-200"
                    >
                      <Play className="w-4 h-4" />
                      <span>Push to Simulation</span>
                    </button>
                    <button
                      onClick={handleMarkAOG}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-all duration-200"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span>Mark AOG</span>
                    </button>
                    <button
                      onClick={handleAddMaintenanceLog}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-all duration-200"
                    >
                      <Wrench className="w-4 h-4" />
                      <span>Add Maintenance Log</span>
                    </button>
                    <button
                      onClick={handleCenterOnMap}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-all duration-200"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Center on Map</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Plane className="w-10 h-10 text-gray-300" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Select Aircraft</h3>
                <p className="text-gray-500">Choose an aircraft from the table to view detailed information and available actions</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}