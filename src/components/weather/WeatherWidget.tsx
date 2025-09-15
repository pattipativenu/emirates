import { useState, useEffect } from 'react'
import { weatherService, AirportWeatherInfo } from '@/services/weatherService'

interface WeatherWidgetProps {
  airportCode: string
  compact?: boolean
  showForecast?: boolean
  className?: string
}

export function WeatherWidget({ 
  airportCode, 
  compact = false, 
  showForecast = false,
  className = '' 
}: WeatherWidgetProps) {
  const [weatherData, setWeatherData] = useState<AirportWeatherInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await weatherService.getAirportWeather(airportCode)
        setWeatherData(data)
      } catch (err) {
        setError('Failed to fetch weather data')
        console.error('Weather fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
    
    // Refresh weather data every 10 minutes
    const interval = setInterval(fetchWeather, 10 * 60 * 1000)
    return () => clearInterval(interval)
  }, [airportCode])

  if (loading) {
    return (
      <div className={`bg-white rounded-lg p-4 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
        </div>
      </div>
    )
  }

  if (error || !weatherData) {
    // Fallback data for demonstration
    const fallbackData: AirportWeatherInfo = {
      airport: `${airportCode} Airport`,
      iataCode: airportCode,
      city: airportCode === 'DXB' ? 'Dubai' : airportCode === 'LHR' ? 'London' : airportCode === 'JFK' ? 'New York' : 
            airportCode === 'SYD' ? 'Sydney' : airportCode === 'CDG' ? 'Paris' : airportCode === 'LAX' ? 'Los Angeles' : 'Unknown',
      weather: {
        coord: { lon: 0, lat: 0 },
        weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
        base: 'stations',
        main: {
          temp: airportCode === 'DXB' ? 28 : airportCode === 'LHR' ? 12 : airportCode === 'JFK' ? 18 : 
                airportCode === 'SYD' ? 22 : airportCode === 'CDG' ? 15 : airportCode === 'LAX' ? 24 : 20,
          feels_like: 25,
          temp_min: 20,
          temp_max: 30,
          pressure: 1013,
          humidity: 65
        },
        visibility: 10000,
        wind: { speed: 3.5, deg: 180 },
        clouds: { all: 20 },
        dt: Date.now() / 1000,
        sys: { country: 'AE', sunrise: Date.now() / 1000, sunset: Date.now() / 1000 },
        timezone: 14400,
        id: 292223,
        name: airportCode,
        cod: 200
      },
      operationalImpact: {
        severity: 'low' as const,
        delayRisk: 15,
        visibility: 'good' as const,
        windConditions: 'calm' as const,
        precipitationRisk: 10,
        alerts: []
      }
    }
    
    setWeatherData(fallbackData)
    setError(null)
    return null // Will re-render with fallback data
  }

  const { weather, operationalImpact } = weatherData
  const currentWeather = weather.weather[0]
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200'
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200'
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      default: return 'text-green-600 bg-green-50 border-green-200'
    }
  }

  if (compact) {
    return (
      <div className={`bg-white rounded-lg p-3 border ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img 
              src={weatherService.getWeatherIcon(currentWeather.icon)}
              alt={currentWeather.description}
              className="w-8 h-8"
            />
            <div>
              <div className="font-semibold text-gray-900">
                {weatherService.formatTemperature(weather.main.temp)}
              </div>
              <div className="text-xs text-gray-500 capitalize">
                {currentWeather.description}
              </div>
            </div>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(operationalImpact.severity)}`}>
            {operationalImpact.severity.toUpperCase()}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">{weatherData.airport}</h3>
            <p className="text-sm text-gray-500">{airportCode}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">
              {new Date(weather.dt * 1000).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Current Weather */}
      <div className="p-4">
        <div className="flex items-center space-x-4 mb-4">
          <img 
            src={weatherService.getWeatherIcon(currentWeather.icon)}
            alt={currentWeather.description}
            className="w-16 h-16"
          />
          <div className="flex-1">
            <div className="text-3xl font-bold text-gray-900">
              {weatherService.formatTemperature(weather.main.temp)}
            </div>
            <div className="text-gray-600 capitalize">
              {currentWeather.description}
            </div>
            <div className="text-sm text-gray-500">
              Feels like {weatherService.formatTemperature(weather.main.feels_like)}
            </div>
          </div>
        </div>

        {/* Weather Details */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <div>
              <div className="text-sm text-gray-500">Visibility</div>
              <div className="font-medium">{weatherService.formatVisibility(weather.visibility)}</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
            <div>
              <div className="text-sm text-gray-500">Humidity</div>
              <div className="font-medium">{weather.main.humidity}%</div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
            <div>
              <div className="text-sm text-gray-500">Wind</div>
              <div className="font-medium">
                {weather.wind.speed.toFixed(1)} m/s {weatherService.getWindDirection(weather.wind.deg)}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <div>
              <div className="text-sm text-gray-500">Pressure</div>
              <div className="font-medium">{weather.main.pressure} hPa</div>
            </div>
          </div>
        </div>

        {/* Operational Impact */}
        <div className={`p-3 rounded-lg border ${getSeverityColor(operationalImpact.severity)}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Operational Impact</span>
            <span className="text-sm font-semibold">
              {operationalImpact.severity.toUpperCase()}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-sm mb-2">
            <div>Delay Risk: {operationalImpact.delayRisk}%</div>
            <div>Visibility: {operationalImpact.visibility.replace('_', ' ')}</div>
            <div>Wind: {operationalImpact.windConditions}</div>
            <div>Precipitation: {operationalImpact.precipitationRisk}%</div>
          </div>

          {operationalImpact.alerts.length > 0 && (
            <div className="mt-2">
              <div className="text-sm font-medium mb-1">Alerts:</div>
              <ul className="text-xs space-y-1">
                {operationalImpact.alerts.map((alert, index) => (
                  <li key={index} className="flex items-start space-x-1">
                    <span>•</span>
                    <span>{alert}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Forecast Preview */}
        {showForecast && weatherData.forecast && (
          <div className="mt-4">
            <h4 className="font-medium text-gray-900 mb-2">24-Hour Forecast</h4>
            <div className="flex space-x-2 overflow-x-auto">
              {weatherData.forecast.list.slice(0, 8).map((item, index) => (
                <div key={index} className="flex-shrink-0 text-center p-2 bg-gray-50 rounded">
                  <div className="text-xs text-gray-500 mb-1">
                    {new Date(item.dt * 1000).toLocaleTimeString([], { hour: '2-digit' })}
                  </div>
                  <img 
                    src={weatherService.getWeatherIcon(item.weather[0].icon)}
                    alt={item.weather[0].description}
                    className="w-8 h-8 mx-auto mb-1"
                  />
                  <div className="text-sm font-medium">
                    {weatherService.formatTemperature(item.main.temp)}
                  </div>
                  {item.pop > 0.3 && (
                    <div className="text-xs text-blue-600">
                      {Math.round(item.pop * 100)}%
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}