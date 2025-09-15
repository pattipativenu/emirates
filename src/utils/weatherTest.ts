// Weather Service Test Utility
// Use this to test the new Supabase weather API integration

import { weatherService } from '@/services/weatherService'

export async function testWeatherService() {
  console.log('🌤️ Testing Weather Service with Supabase API...')
  
  try {
    // Test 1: Current weather for Dubai
    console.log('\n1. Testing current weather for Dubai:')
    const dubaiWeather = await weatherService.getCurrentWeather('Dubai')
    console.log('✅ Dubai weather:', {
      temp: dubaiWeather.main.temp,
      description: dubaiWeather.weather[0].description,
      humidity: dubaiWeather.main.humidity,
      windSpeed: dubaiWeather.wind.speed
    })

    // Test 2: Airport weather by IATA code
    console.log('\n2. Testing airport weather for DXB:')
    const dxbWeather = await weatherService.getAirportWeather('DXB')
    if (dxbWeather) {
      console.log('✅ DXB airport weather:', {
        airport: dxbWeather.airport,
        city: dxbWeather.city,
        temp: dxbWeather.weather.main.temp,
        operationalImpact: dxbWeather.operationalImpact.severity
      })
    }

    // Test 3: Multiple cities
    console.log('\n3. Testing multiple airport weather:')
    const multipleWeather = await weatherService.getMultipleAirportsWeather(['DXB', 'LHR', 'JFK'])
    console.log('✅ Multiple airports:', multipleWeather.map(w => ({
      code: w.iataCode,
      city: w.city,
      temp: w.weather.main.temp
    })))

    // Test 4: Forecast
    console.log('\n4. Testing forecast for London:')
    const londonForecast = await weatherService.getForecast('London')
    console.log('✅ London forecast (next 3 entries):', 
      londonForecast.list.slice(0, 3).map(item => ({
        time: item.dt_txt,
        temp: item.main.temp,
        description: item.weather[0].description
      }))
    )

    // Test 5: Air pollution
    console.log('\n5. Testing air pollution for Mumbai:')
    const mumbaiPollution = await weatherService.getAirPollution('Mumbai')
    if (mumbaiPollution.list.length > 0) {
      const aqi = mumbaiPollution.list[0].main.aqi
      const aqiInfo = weatherService.getAirQualityLevel(aqi)
      console.log('✅ Mumbai air quality:', {
        aqi,
        level: aqiInfo.level,
        description: aqiInfo.description
      })
    }

    // Test 6: All available cities
    console.log('\n6. All available cities:')
    const cities = weatherService.getAllCities()
    console.log('✅ Available cities:', cities.slice(0, 10), `... and ${cities.length - 10} more`)

    console.log('\n🎉 All weather service tests passed!')
    return true

  } catch (error) {
    console.error('❌ Weather service test failed:', error)
    return false
  }
}

// Quick test function for a specific city
export async function testCityWeather(city: string) {
  try {
    console.log(`🌤️ Testing weather for ${city}...`)
    const weather = await weatherService.getCurrentWeather(city)
    console.log('✅ Weather data:', {
      city: weather.name,
      temp: `${Math.round(weather.main.temp)}°C`,
      description: weather.weather[0].description,
      humidity: `${weather.main.humidity}%`,
      windSpeed: `${weather.wind.speed} m/s`
    })
    return weather
  } catch (error) {
    console.error(`❌ Failed to get weather for ${city}:`, error)
    return null
  }
}

// Test function to verify airport-city mapping
export function testAirportMapping() {
  console.log('🗺️ Testing airport-city mapping...')
  
  const testCases = [
    { code: 'DXB', expectedCity: 'Dubai' },
    { code: 'LHR', expectedCity: 'London' },
    { code: 'JFK', expectedCity: 'New York' },
    { code: 'BOM', expectedCity: 'Mumbai' },
    { code: 'SIN', expectedCity: 'Singapore' }
  ]

  testCases.forEach(({ code, expectedCity }) => {
    const airport = weatherService.getAirportByCity(expectedCity)
    if (airport && airport.iata === code) {
      console.log(`✅ ${code} → ${expectedCity} mapping correct`)
    } else {
      console.log(`❌ ${code} → ${expectedCity} mapping failed`)
    }
  })

  console.log('🎯 Airport mapping test complete!')
}