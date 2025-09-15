// Weather Integration Example
// Shows how weather data updates when airport/region changes

import React, { useState, useEffect } from 'react'
import { weatherService, AirportWeatherInfo } from '@/services/weatherService'
import { Airport } from '@/data/airportData'

interface Props {
  selectedAirport: Airport
}

export const WeatherIntegrationExample = React.memo<Props>(({ selectedAirport }) => {
  const [weatherData, setWeatherData] = useState<AirportWeatherInfo | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchWeatherForAirport = async () => {
      if (!selectedAirport) return
      
      setLoading(true)
      try {
        // Method 1: Get weather by IATA code (if available in our EMIRATES_AIRPORTS)
        let weather = await weatherService.getAirportWeather(selectedAirport.code)
        
        // Method 2: If not found, get weather by city name directly
        if (!weather) {
          const cityWeather = await weatherService.getWeatherByCity(selectedAirport.city)
          weather = {
            airport: selectedAirport.name,
            iataCode: selectedAirport.code,
            city: selectedAirport.city,
            weather: cityWeather.weather,
            forecast: cityWeather.forecast,
            airPollution: cityWeather.airPollution,
            operationalImpact: {
              severity: 'low' as const,
              delayRisk: 0,
              visibility: 'good' as const,
              windConditions: 'calm' as const,
              precipitationRisk: 0,
              alerts: []
            }
          }
        }
        
        setWeatherData(weather)
      } catch (error) {
        console.error(`Failed to fetch weather for ${selectedAirport.city}:`, error)
        setWeatherData(null)
      } finally {
        setLoading(false)
      }
    }

    fetchWeatherForAirport()
  }, [selectedAirport.code, selectedAirport.city])

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
        </div>
      </div>
    )
  }

  if (!weatherData) {
    return (
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="text-center text-gray-500">
          <div className="text-2xl mb-2">🌤️</div>
          <div>Weather data unavailable for {selectedAirport.city}</div>
        </div>
      </div>
    )
  }

  const { weather, operationalImpact } = weatherData
  const currentWeather = weather.weather[0]

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{weatherData.city} Weather</h3>
          <p className="text-sm text-gray-600">{selectedAirport.code} - {selectedAirport.name}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {weatherService.formatTemperature(weather.main.temp)}
          </div>
          <div className="text-sm text-gray-600 capitalize">
            {currentWeather.description}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-3">
        <div className="text-center">
          <div className="text-sm text-gray-500">Humidity</div>
          <div className="font-medium">{weather.main.humidity}%</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-500">Wind</div>
          <div className="font-medium">{weather.wind.speed.toFixed(1)} m/s</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-500">Visibility</div>
          <div className="font-medium">{weatherService.formatVisibility(weather.visibility)}</div>
        </div>
      </div>

      {/* Operational Impact */}
      <div className={`p-3 rounded-lg ${
        operationalImpact.severity === 'critical' ? 'bg-red-50 border border-red-200' :
        operationalImpact.severity === 'high' ? 'bg-orange-50 border border-orange-200' :
        operationalImpact.severity === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
        'bg-green-50 border border-green-200'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Operational Impact</span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            operationalImpact.severity === 'critical' ? 'bg-red-100 text-red-800' :
            operationalImpact.severity === 'high' ? 'bg-orange-100 text-orange-800' :
            operationalImpact.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            {operationalImpact.severity.toUpperCase()}
          </span>
        </div>
        {operationalImpact.delayRisk > 0 && (
          <div className="text-sm text-gray-600 mt-1">
            Delay Risk: {operationalImpact.delayRisk}%
          </div>
        )}
        {operationalImpact.alerts.length > 0 && (
          <div className="mt-2">
            {operationalImpact.alerts.map((alert, index) => (
              <div key={index} className="text-xs text-gray-700 bg-white bg-opacity-50 rounded px-2 py-1 mb-1">
                ⚠️ {alert}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Air Quality (if available) */}
      {weatherData.airPollution && weatherData.airPollution.list.length > 0 && (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm font-medium text-gray-700 mb-1">Air Quality</div>
          {(() => {
            const aqi = weatherData.airPollution.list[0].main.aqi
            const aqiInfo = weatherService.getAirQualityLevel(aqi)
            return (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{aqiInfo.level}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium bg-${aqiInfo.color}-100 text-${aqiInfo.color}-800`}>
                  AQI {aqi}
                </span>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
})

WeatherIntegrationExample.displayName = 'WeatherIntegrationExample'