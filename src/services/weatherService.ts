// Weather Service for Emirates Operations Dashboard
// Integrates with Supabase Weather API for real-time weather data

export interface WeatherCondition {
  id: number
  main: string
  description: string
  icon: string
}

export interface WeatherData {
  coord: {
    lon: number
    lat: number
  }
  weather: WeatherCondition[]
  base: string
  main: {
    temp: number
    feels_like: number
    temp_min: number
    temp_max: number
    pressure: number
    humidity: number
    sea_level?: number
    grnd_level?: number
  }
  visibility: number
  wind: {
    speed: number
    deg: number
    gust?: number
  }
  rain?: {
    '1h'?: number
    '3h'?: number
  }
  snow?: {
    '1h'?: number
    '3h'?: number
  }
  clouds: {
    all: number
  }
  dt: number
  sys: {
    type?: number
    id?: number
    country: string
    sunrise: number
    sunset: number
  }
  timezone: number
  id: number
  name: string
  cod: number
}

export interface WeatherForecast {
  cod: string
  message: number
  cnt: number
  list: Array<{
    dt: number
    main: {
      temp: number
      feels_like: number
      temp_min: number
      temp_max: number
      pressure: number
      sea_level: number
      grnd_level: number
      humidity: number
      temp_kf: number
    }
    weather: WeatherCondition[]
    clouds: {
      all: number
    }
    wind: {
      speed: number
      deg: number
      gust?: number
    }
    visibility: number
    pop: number
    rain?: {
      '3h': number
    }
    snow?: {
      '3h': number
    }
    sys: {
      pod: string
    }
    dt_txt: string
  }>
  city: {
    id: number
    name: string
    coord: {
      lat: number
      lon: number
    }
    country: string
    population: number
    timezone: number
    sunrise: number
    sunset: number
  }
}

export interface AirPollutionData {
  coord: {
    lon: number
    lat: number
  }
  list: Array<{
    main: {
      aqi: number
    }
    components: {
      co: number
      no: number
      no2: number
      o3: number
      so2: number
      pm2_5: number
      pm10: number
      nh3: number
    }
    dt: number
  }>
}

export interface AirportWeatherInfo {
  airport: string
  iataCode: string
  city: string
  weather: WeatherData
  forecast?: WeatherForecast
  airPollution?: AirPollutionData
  operationalImpact: {
    severity: 'low' | 'medium' | 'high' | 'critical'
    delayRisk: number // 0-100
    visibility: 'good' | 'poor' | 'very_poor'
    windConditions: 'calm' | 'moderate' | 'strong' | 'severe'
    precipitationRisk: number // 0-100
    alerts: string[]
  }
}

// Emirates airports with their cities from our regional data
export const EMIRATES_AIRPORTS = {
  // India
  DEL: { name: 'Indira Gandhi International', city: 'Delhi', iata: 'DEL' },
  BOM: { name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai', iata: 'BOM' },
  BLR: { name: 'Kempegowda International', city: 'Bangalore', iata: 'BLR' },
  MAA: { name: 'Chennai International', city: 'Chennai', iata: 'MAA' },
  HYD: { name: 'Rajiv Gandhi International', city: 'Hyderabad', iata: 'HYD' },
  COK: { name: 'Cochin International', city: 'Kochi', iata: 'COK' },
  CCU: { name: 'Netaji Subhash Chandra Bose International', city: 'Kolkata', iata: 'CCU' },
  AMD: { name: 'Sardar Vallabhbhai Patel International', city: 'Ahmedabad', iata: 'AMD' },
  
  // UAE
  DXB: { name: 'Dubai International', city: 'Dubai', iata: 'DXB' },
  AUH: { name: 'Abu Dhabi International', city: 'Abu Dhabi', iata: 'AUH' },
  SHJ: { name: 'Sharjah International', city: 'Sharjah', iata: 'SHJ' },
  
  // UK
  LHR: { name: 'Heathrow Airport', city: 'London', iata: 'LHR' },
  LGW: { name: 'Gatwick Airport', city: 'London', iata: 'LGW' },
  MAN: { name: 'Manchester Airport', city: 'Manchester', iata: 'MAN' },
  EDI: { name: 'Edinburgh Airport', city: 'Edinburgh', iata: 'EDI' },
  
  // Germany
  FRA: { name: 'Frankfurt Airport', city: 'Frankfurt', iata: 'FRA' },
  MUC: { name: 'Munich Airport', city: 'Munich', iata: 'MUC' },
  DUS: { name: 'Düsseldorf Airport', city: 'Düsseldorf', iata: 'DUS' },
  HAM: { name: 'Hamburg Airport', city: 'Hamburg', iata: 'HAM' },
  TXL: { name: 'Berlin Brandenburg', city: 'Berlin', iata: 'TXL' },
  
  // Australia
  SYD: { name: 'Sydney Kingsford Smith', city: 'Sydney', iata: 'SYD' },
  MEL: { name: 'Melbourne Airport', city: 'Melbourne', iata: 'MEL' },
  BNE: { name: 'Brisbane Airport', city: 'Brisbane', iata: 'BNE' },
  PER: { name: 'Perth Airport', city: 'Perth', iata: 'PER' },
  
  // USA
  JFK: { name: 'John F. Kennedy International', city: 'New York', iata: 'JFK' },
  LAX: { name: 'Los Angeles International', city: 'Los Angeles', iata: 'LAX' },
  SFO: { name: 'San Francisco International', city: 'San Francisco', iata: 'SFO' },
  ORD: { name: 'O\'Hare International', city: 'Chicago', iata: 'ORD' },
  
  // Singapore
  SIN: { name: 'Singapore Changi', city: 'Singapore', iata: 'SIN' },
  
  // South Africa
  JNB: { name: 'OR Tambo International', city: 'Johannesburg', iata: 'JNB' },
  CPT: { name: 'Cape Town International', city: 'Cape Town', iata: 'CPT' }
}

class WeatherService {
  private baseUrl = 'https://xkhjuiwdqguozwtctpjc.supabase.co/functions/v1/weather-data'
  private cache = new Map<string, { data: any, timestamp: number }>()
  private cacheTimeout = 10 * 60 * 1000 // 10 minutes

  private isCacheValid(key: string): boolean {
    const cached = this.cache.get(key)
    if (!cached) return false
    return Date.now() - cached.timestamp < this.cacheTimeout
  }

  private async fetchWithCache<T>(url: string, cacheKey: string): Promise<T> {
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey)!.data
    }

    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status} ${response.statusText}`)
      }
      
      const data = await response.json()
      this.cache.set(cacheKey, { data, timestamp: Date.now() })
      return data
    } catch (error) {
      console.error('Weather API fetch error:', error)
      throw error
    }
  }

  // Current Weather for any city
  async getCurrentWeather(city = 'Dubai'): Promise<WeatherData> {
    const url = `${this.baseUrl}?city=${encodeURIComponent(city)}&units=metric&endpoint=weather`
    const cacheKey = `current_${city}`
    return this.fetchWithCache<WeatherData>(url, cacheKey)
  }

  // 5-Day Forecast for any city
  async getForecast(city = 'Dubai'): Promise<WeatherForecast> {
    const url = `${this.baseUrl}?city=${encodeURIComponent(city)}&units=metric&endpoint=forecast`
    const cacheKey = `forecast_${city}`
    return this.fetchWithCache<WeatherForecast>(url, cacheKey)
  }

  // Air Pollution Data for any city
  async getAirPollution(city = 'Dubai'): Promise<AirPollutionData> {
    const url = `${this.baseUrl}?city=${encodeURIComponent(city)}&endpoint=air_pollution`
    const cacheKey = `pollution_${city}`
    return this.fetchWithCache<AirPollutionData>(url, cacheKey)
  }

  // Get comprehensive weather data for an airport by IATA code
  async getAirportWeather(iataCode: string): Promise<AirportWeatherInfo | null> {
    const airport = EMIRATES_AIRPORTS[iataCode as keyof typeof EMIRATES_AIRPORTS]
    if (!airport) {
      console.warn(`Airport ${iataCode} not found in Emirates airports list`)
      return null
    }

    try {
      const [weather, forecast, airPollution] = await Promise.all([
        this.getCurrentWeather(airport.city),
        this.getForecast(airport.city).catch(() => null), // Optional
        this.getAirPollution(airport.city).catch(() => null) // Optional
      ])

      const operationalImpact = this.assessOperationalImpact(weather)

      return {
        airport: airport.name,
        iataCode: airport.iata,
        city: airport.city,
        weather,
        forecast: forecast || undefined,
        airPollution: airPollution || undefined,
        operationalImpact
      }
    } catch (error) {
      console.error(`Error fetching weather for ${iataCode} (${airport.city}):`, error)
      return null
    }
  }

  // Get weather for multiple airports
  async getMultipleAirportsWeather(iataCodesList: string[]): Promise<AirportWeatherInfo[]> {
    const promises = iataCodesList.map(code => this.getAirportWeather(code))
    const results = await Promise.all(promises)
    return results.filter(result => result !== null) as AirportWeatherInfo[]
  }

  // Get weather by city name directly
  async getWeatherByCity(city: string): Promise<{
    weather: WeatherData
    forecast?: WeatherForecast
    airPollution?: AirPollutionData
  }> {
    try {
      const [weather, forecast, airPollution] = await Promise.all([
        this.getCurrentWeather(city),
        this.getForecast(city).catch(() => null),
        this.getAirPollution(city).catch(() => null)
      ])

      return {
        weather,
        forecast: forecast || undefined,
        airPollution: airPollution || undefined
      }
    } catch (error) {
      console.error(`Error fetching weather for city ${city}:`, error)
      throw error
    }
  }

  private assessOperationalImpact(weather: WeatherData): AirportWeatherInfo['operationalImpact'] {
    const alerts: string[] = []
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low'
    let delayRisk = 0
    let visibility: 'good' | 'poor' | 'very_poor' = 'good'
    let windConditions: 'calm' | 'moderate' | 'strong' | 'severe' = 'calm'
    let precipitationRisk = 0

    // Assess visibility
    if (weather.visibility < 1000) {
      visibility = 'very_poor'
      severity = 'critical'
      delayRisk += 40
      alerts.push('Very poor visibility - significant delays expected')
    } else if (weather.visibility < 5000) {
      visibility = 'poor'
      severity = 'high'
      delayRisk += 25
      alerts.push('Poor visibility conditions')
    }

    // Assess wind conditions
    const windSpeed = weather.wind.speed
    if (windSpeed > 15) {
      windConditions = 'severe'
      severity = 'critical'
      delayRisk += 35
      alerts.push('Severe wind conditions - operations may be suspended')
    } else if (windSpeed > 10) {
      windConditions = 'strong'
      severity = severity === 'critical' ? 'critical' : 'high'
      delayRisk += 20
      alerts.push('Strong winds affecting operations')
    } else if (windSpeed > 5) {
      windConditions = 'moderate'
      delayRisk += 5
    }

    // Assess precipitation
    if (weather.rain || weather.snow) {
      const rainIntensity = weather.rain?.['1h'] || weather.rain?.['3h'] || 0
      const snowIntensity = weather.snow?.['1h'] || weather.snow?.['3h'] || 0
      
      if (rainIntensity > 10 || snowIntensity > 5) {
        precipitationRisk = 80
        severity = 'critical'
        delayRisk += 30
        alerts.push('Heavy precipitation - significant operational impact')
      } else if (rainIntensity > 2.5 || snowIntensity > 1) {
        precipitationRisk = 50
        severity = severity === 'critical' ? 'critical' : 'high'
        delayRisk += 15
        alerts.push('Moderate precipitation affecting operations')
      } else if (rainIntensity > 0 || snowIntensity > 0) {
        precipitationRisk = 25
        delayRisk += 5
        alerts.push('Light precipitation')
      }
    }

    // Check for severe weather conditions
    const mainWeather = weather.weather[0]?.main.toLowerCase()
    if (['thunderstorm', 'tornado'].includes(mainWeather)) {
      severity = 'critical'
      delayRisk = Math.max(delayRisk, 60)
      alerts.push('Severe weather alert - thunderstorms in area')
    }

    // Temperature extremes
    if (weather.main.temp < -10 || weather.main.temp > 45) {
      severity = severity === 'critical' ? 'critical' : 'high'
      delayRisk += 10
      alerts.push('Extreme temperature conditions')
    }

    // Cap delay risk at 100
    delayRisk = Math.min(delayRisk, 100)

    // Adjust severity based on overall delay risk
    if (delayRisk > 50 && severity !== 'critical') {
      severity = 'high'
    } else if (delayRisk > 25 && severity === 'low') {
      severity = 'medium'
    }

    return {
      severity,
      delayRisk,
      visibility,
      windConditions,
      precipitationRisk,
      alerts
    }
  }

  // Utility methods
  getWeatherIcon(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`
  }

  formatTemperature(temp: number, unit: 'C' | 'F' = 'C'): string {
    if (unit === 'F') {
      return `${Math.round((temp * 9/5) + 32)}°F`
    }
    return `${Math.round(temp)}°C`
  }

  getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
    const index = Math.round(degrees / 22.5) % 16
    return directions[index]
  }

  formatVisibility(visibility: number): string {
    if (visibility >= 10000) return '10+ km'
    return `${(visibility / 1000).toFixed(1)} km`
  }

  getAirQualityLevel(aqi: number): { level: string; color: string; description: string } {
    if (aqi <= 50) return { level: 'Good', color: 'green', description: 'Air quality is satisfactory' }
    if (aqi <= 100) return { level: 'Moderate', color: 'yellow', description: 'Air quality is acceptable' }
    if (aqi <= 150) return { level: 'Unhealthy for Sensitive Groups', color: 'orange', description: 'May cause minor issues for sensitive people' }
    if (aqi <= 200) return { level: 'Unhealthy', color: 'red', description: 'May cause health issues' }
    if (aqi <= 300) return { level: 'Very Unhealthy', color: 'purple', description: 'Health warnings of emergency conditions' }
    return { level: 'Hazardous', color: 'maroon', description: 'Health alert: everyone may experience serious health effects' }
  }

  // Get all available cities
  getAllCities(): string[] {
    return Object.values(EMIRATES_AIRPORTS).map(airport => airport.city)
  }

  // Get airport by city name
  getAirportByCity(city: string): typeof EMIRATES_AIRPORTS[keyof typeof EMIRATES_AIRPORTS] | null {
    const entry = Object.values(EMIRATES_AIRPORTS).find(airport => airport.city.toLowerCase() === city.toLowerCase())
    return entry || null
  }
}

export const weatherService = new WeatherService()
export default weatherService