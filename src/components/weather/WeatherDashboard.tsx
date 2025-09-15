import { useState, useEffect } from 'react'
import { weatherService, AirportWeatherInfo } from '@/services/weatherService'
import { WeatherWidget } from './WeatherWidget'

interface WeatherDashboardProps {
    airports?: string[]
    className?: string
}

const DEFAULT_AIRPORTS = ['DXB', 'LHR', 'JFK', 'SYD', 'CDG']

export function WeatherDashboard({
    airports = DEFAULT_AIRPORTS,
    className = ''
}: WeatherDashboardProps) {
    const [weatherData, setWeatherData] = useState<AirportWeatherInfo[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

    useEffect(() => {
        const fetchAllWeather = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await weatherService.getMultipleAirportsWeather(airports)
                setWeatherData(data)
                setLastUpdated(new Date())
            } catch (err) {
                setError('Failed to fetch weather data')
                console.error('Weather dashboard fetch error:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchAllWeather()

        // Refresh weather data every 15 minutes
        const interval = setInterval(fetchAllWeather, 15 * 60 * 1000)
        return () => clearInterval(interval)
    }, [airports])

    const getSeverityStats = () => {
        const stats = { critical: 0, high: 0, medium: 0, low: 0 }
        weatherData.forEach(airport => {
            stats[airport.operationalImpact.severity]++
        })
        return stats
    }

    const getAverageDelayRisk = () => {
        if (weatherData.length === 0) return 0
        const total = weatherData.reduce((sum, airport) => sum + airport.operationalImpact.delayRisk, 0)
        return Math.round(total / weatherData.length)
    }

    if (loading) {
        return (
            <div className={`bg-white rounded-lg p-6 ${className}`}>
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-32 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className={`bg-white rounded-lg p-6 border border-red-200 ${className}`}>
                <div className="flex items-center space-x-2 text-red-600 mb-4">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <span>Weather Dashboard Unavailable</span>
                </div>
                <p className="text-gray-600">Unable to load weather data. Please check your internet connection and API configuration.</p>
            </div>
        )
    }

    const severityStats = getSeverityStats()
    const averageDelayRisk = getAverageDelayRisk()

    return (
        <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
            {/* Header */}
            <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Weather Operations Center</h2>
                            <p className="text-sm text-gray-500">
                                Real-time weather monitoring for Emirates network
                            </p>
                        </div>
                    </div>

                    {lastUpdated && (
                        <div className="text-right">
                            <div className="text-sm text-gray-500">Last updated</div>
                            <div className="text-sm font-medium text-gray-900">
                                {lastUpdated.toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-sm text-gray-600">Average Delay Risk</div>
                        <div className="text-2xl font-bold text-gray-900">{averageDelayRisk}%</div>
                    </div>

                    <div className="bg-red-50 rounded-lg p-3">
                        <div className="text-sm text-red-600">Critical Alerts</div>
                        <div className="text-2xl font-bold text-red-600">{severityStats.critical}</div>
                    </div>

                    <div className="bg-orange-50 rounded-lg p-3">
                        <div className="text-sm text-orange-600">High Impact</div>
                        <div className="text-2xl font-bold text-orange-600">{severityStats.high}</div>
                    </div>

                    <div className="bg-green-50 rounded-lg p-3">
                        <div className="text-sm text-green-600">Normal Ops</div>
                        <div className="text-2xl font-bold text-green-600">{severityStats.low}</div>
                    </div>
                </div>
            </div>

            {/* Weather Grid */}
            <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {weatherData.map((airport) => (
                        <WeatherWidget
                            key={airport.iataCode}
                            airportCode={airport.iataCode}
                            compact={false}
                            showForecast={false}
                            className="h-full"
                        />
                    ))}
                </div>
            </div>

            {/* Critical Alerts Section */}
            {weatherData.some(airport => airport.operationalImpact.alerts.length > 0) && (
                <div className="p-6 border-t border-gray-100">
                    <h3 className="font-semibold text-gray-900 mb-3">Active Weather Alerts</h3>
                    <div className="space-y-2">
                        {weatherData
                            .filter(airport => airport.operationalImpact.alerts.length > 0)
                            .map((airport) => (
                                <div key={airport.iataCode} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                    <div className="flex items-start space-x-3">
                                        <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                        </svg>
                                        <div className="flex-1">
                                            <div className="font-medium text-yellow-800">
                                                {airport.iataCode} - {airport.airport}
                                            </div>
                                            <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                                                {airport.operationalImpact.alerts.map((alert, index) => (
                                                    <li key={index}>• {alert}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    )
}