export interface Airport {
  code: string
  name: string
  city: string
  country: string
  region: string
  timezone: string
  terminals: string[]
  gatesPerTerminal: { [key: string]: number }
  status: 'operational' | 'maintenance' | 'disrupted'
  coordinates: { lat: number; lng: number }
}

// Updated airport data based on your specifications
export const AIRPORTS: Airport[] = [
  // Germany (Region: Europe)
  {
    code: 'FRA',
    name: 'Frankfurt',
    city: 'Frankfurt',
    country: 'Germany',
    region: 'Europe',
    timezone: 'GMT+1',
    terminals: ['1', '2', '3'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13 },
    status: 'operational',
    coordinates: { lat: 50.0379, lng: 8.5622 }
  },
  {
    code: 'MUC',
    name: 'Munich',
    city: 'Munich',
    country: 'Germany',
    region: 'Europe',
    timezone: 'GMT+1',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 14 },
    status: 'operational',
    coordinates: { lat: 48.3537, lng: 11.7751 }
  },
  {
    code: 'DUS',
    name: 'Düsseldorf',
    city: 'Düsseldorf',
    country: 'Germany',
    region: 'Europe',
    timezone: 'GMT+1',
    terminals: ['A', 'B', 'C'],
    gatesPerTerminal: { A: 15, B: 14, C: 13 },
    status: 'operational',
    coordinates: { lat: 51.2895, lng: 6.7668 }
  },
  {
    code: 'HAM',
    name: 'Hamburg',
    city: 'Hamburg',
    country: 'Germany',
    region: 'Europe',
    timezone: 'GMT+1',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 12 },
    status: 'maintenance',
    coordinates: { lat: 53.6304, lng: 9.9882 }
  },
  {
    code: 'TXL',
    name: 'Berlin',
    city: 'Berlin',
    country: 'Germany',
    region: 'Europe',
    timezone: 'GMT+1',
    terminals: ['1', '2', '5'],
    gatesPerTerminal: { '1': 15, '2': 13, '5': 11 },
    status: 'operational',
    coordinates: { lat: 52.3667, lng: 13.5033 }
  },

  // Australia (Region: Oceania)
  {
    code: 'SYD',
    name: 'Sydney',
    city: 'Sydney',
    country: 'Australia',
    region: 'Oceania',
    timezone: 'GMT+10',
    terminals: ['1', '2', '3'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13 },
    status: 'operational',
    coordinates: { lat: -33.9399, lng: 151.1753 }
  },
  {
    code: 'MEL',
    name: 'Melbourne',
    city: 'Melbourne',
    country: 'Australia',
    region: 'Oceania',
    timezone: 'GMT+10',
    terminals: ['1', '2', '3', '4'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13, '4': 12 },
    status: 'operational',
    coordinates: { lat: -37.6690, lng: 144.8410 }
  },
  {
    code: 'BNE',
    name: 'Brisbane',
    city: 'Brisbane',
    country: 'Australia',
    region: 'Oceania',
    timezone: 'GMT+10',
    terminals: ['D', 'I'],
    gatesPerTerminal: { D: 15, I: 14 },
    status: 'operational',
    coordinates: { lat: -27.3942, lng: 153.1218 }
  },
  {
    code: 'PER',
    name: 'Perth',
    city: 'Perth',
    country: 'Australia',
    region: 'Oceania',
    timezone: 'GMT+8',
    terminals: ['1', '2', '3', '4'],
    gatesPerTerminal: { '1': 15, '2': 13, '3': 11, '4': 9 },
    status: 'operational',
    coordinates: { lat: -31.9403, lng: 115.9669 }
  },
  {
    code: 'ADL',
    name: 'Adelaide',
    city: 'Adelaide',
    country: 'Australia',
    region: 'Oceania',
    timezone: 'GMT+9:30',
    terminals: ['1'],
    gatesPerTerminal: { '1': 15 },
    status: 'operational',
    coordinates: { lat: -34.9285, lng: 138.5999 }
  },

  // India (Region: Asia)
  {
    code: 'BOM',
    name: 'Mumbai',
    city: 'Mumbai',
    country: 'India',
    region: 'Asia',
    timezone: 'GMT+5:30',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 14 },
    status: 'operational',
    coordinates: { lat: 19.0896, lng: 72.8656 }
  },
  {
    code: 'DEL',
    name: 'Delhi',
    city: 'Delhi',
    country: 'India',
    region: 'Asia',
    timezone: 'GMT+5:30',
    terminals: ['1', '2', '3'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13 },
    status: 'operational',
    coordinates: { lat: 28.5562, lng: 77.1000 }
  },
  {
    code: 'BLR',
    name: 'Bangalore',
    city: 'Bangalore',
    country: 'India',
    region: 'Asia',
    timezone: 'GMT+5:30',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 14 },
    status: 'operational',
    coordinates: { lat: 13.1986, lng: 77.7066 }
  },
  {
    code: 'MAA',
    name: 'Chennai',
    city: 'Chennai',
    country: 'India',
    region: 'Asia',
    timezone: 'GMT+5:30',
    terminals: ['1', '4'],
    gatesPerTerminal: { '1': 15, '4': 14 },
    status: 'operational',
    coordinates: { lat: 12.9941, lng: 80.1709 }
  },
  {
    code: 'CCU',
    name: 'Kolkata',
    city: 'Kolkata',
    country: 'India',
    region: 'Asia',
    timezone: 'GMT+5:30',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 12 },
    status: 'disrupted',
    coordinates: { lat: 22.6546, lng: 88.4467 }
  },

  // United Kingdom (Region: Europe)
  {
    code: 'LHR',
    name: 'London Heathrow',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    timezone: 'GMT+0',
    terminals: ['2', '3', '4', '5'],
    gatesPerTerminal: { '2': 15, '3': 14, '4': 13, '5': 12 },
    status: 'operational',
    coordinates: { lat: 51.4700, lng: -0.4543 }
  },
  {
    code: 'LGW',
    name: 'London Gatwick',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    timezone: 'GMT+0',
    terminals: ['N', 'S'],
    gatesPerTerminal: { N: 15, S: 14 },
    status: 'operational',
    coordinates: { lat: 51.1481, lng: -0.1903 }
  },
  {
    code: 'MAN',
    name: 'Manchester',
    city: 'Manchester',
    country: 'United Kingdom',
    region: 'Europe',
    timezone: 'GMT+0',
    terminals: ['1', '2', '3'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13 },
    status: 'operational',
    coordinates: { lat: 53.3537, lng: -2.2750 }
  },
  {
    code: 'EDI',
    name: 'Edinburgh',
    city: 'Edinburgh',
    country: 'United Kingdom',
    region: 'Europe',
    timezone: 'GMT+0',
    terminals: ['1'],
    gatesPerTerminal: { '1': 15 },
    status: 'operational',
    coordinates: { lat: 55.9500, lng: -3.3725 }
  },
  {
    code: 'GLA',
    name: 'Glasgow',
    city: 'Glasgow',
    country: 'United Kingdom',
    region: 'Europe',
    timezone: 'GMT+0',
    terminals: ['1'],
    gatesPerTerminal: { '1': 15 },
    status: 'operational',
    coordinates: { lat: 55.8719, lng: -4.4331 }
  },

  // United States (Region: North America)
  {
    code: 'JFK',
    name: 'New York',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    timezone: 'GMT-5',
    terminals: ['1', '4', '5', '7', '8'],
    gatesPerTerminal: { '1': 15, '4': 14, '5': 13, '7': 12, '8': 11 },
    status: 'operational',
    coordinates: { lat: 40.6413, lng: -73.7781 }
  },
  {
    code: 'LAX',
    name: 'Los Angeles',
    city: 'Los Angeles',
    country: 'United States',
    region: 'North America',
    timezone: 'GMT-8',
    terminals: ['1', '2', '3', '4', '5', '6', '7', '8'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13, '4': 12, '5': 11, '6': 10, '7': 9, '8': 8 },
    status: 'operational',
    coordinates: { lat: 33.9425, lng: -118.4081 }
  },
  {
    code: 'ORD',
    name: 'Chicago',
    city: 'Chicago',
    country: 'United States',
    region: 'North America',
    timezone: 'GMT-6',
    terminals: ['1', '2', '3', '5'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13, '5': 12 },
    status: 'operational',
    coordinates: { lat: 41.9742, lng: -87.9073 }
  },
  {
    code: 'MIA',
    name: 'Miami',
    city: 'Miami',
    country: 'United States',
    region: 'North America',
    timezone: 'GMT-5',
    terminals: ['C', 'D', 'E', 'F', 'G', 'H', 'J'],
    gatesPerTerminal: { C: 15, D: 14, E: 13, F: 12, G: 11, H: 10, J: 9 },
    status: 'operational',
    coordinates: { lat: 25.7959, lng: -80.2870 }
  },
  {
    code: 'SFO',
    name: 'San Francisco',
    city: 'San Francisco',
    country: 'United States',
    region: 'North America',
    timezone: 'GMT-8',
    terminals: ['1', '2', '3', 'I'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13, I: 12 },
    status: 'operational',
    coordinates: { lat: 37.6213, lng: -122.3790 }
  },

  // UAE (Region: Middle East/Asia)
  {
    code: 'DXB',
    name: 'Dubai',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    timezone: 'GMT+4',
    terminals: ['1', '2', '3'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13 },
    status: 'operational',
    coordinates: { lat: 25.2532, lng: 55.3657 }
  },
  {
    code: 'AUH',
    name: 'Abu Dhabi',
    city: 'Abu Dhabi',
    country: 'UAE',
    region: 'Middle East',
    timezone: 'GMT+4',
    terminals: ['1', '2', '3'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13 },
    status: 'operational',
    coordinates: { lat: 24.4330, lng: 54.6511 }
  },
  {
    code: 'SHJ',
    name: 'Sharjah',
    city: 'Sharjah',
    country: 'UAE',
    region: 'Middle East',
    timezone: 'GMT+4',
    terminals: ['1'],
    gatesPerTerminal: { '1': 15 },
    status: 'maintenance',
    coordinates: { lat: 25.3286, lng: 55.5172 }
  },
  {
    code: 'AAN',
    name: 'Al Ain',
    city: 'Al Ain',
    country: 'UAE',
    region: 'Middle East',
    timezone: 'GMT+4',
    terminals: ['1'],
    gatesPerTerminal: { '1': 12 },
    status: 'operational',
    coordinates: { lat: 24.2617, lng: 55.6092 }
  },
  {
    code: 'DWC',
    name: 'Al Maktoum',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    timezone: 'GMT+4',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 14 },
    status: 'operational',
    coordinates: { lat: 24.8967, lng: 55.1611 }
  },

  // Singapore (Region: Asia)
  {
    code: 'SIN',
    name: 'Singapore Changi',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia',
    timezone: 'GMT+8',
    terminals: ['1', '2', '3', '4'],
    gatesPerTerminal: { '1': 15, '2': 14, '3': 13, '4': 12 },
    status: 'operational',
    coordinates: { lat: 1.3644, lng: 103.9915 }
  },
  {
    code: 'XSP',
    name: 'Seletar',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia',
    timezone: 'GMT+8',
    terminals: ['1'],
    gatesPerTerminal: { '1': 8 },
    status: 'operational',
    coordinates: { lat: 1.4170, lng: 103.8679 }
  },
  {
    code: 'QPG',
    name: 'Paya Lebar',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia',
    timezone: 'GMT+8',
    terminals: ['1'],
    gatesPerTerminal: { '1': 6 },
    status: 'operational',
    coordinates: { lat: 1.3603, lng: 103.9101 }
  },

  // South Africa (Region: Africa)
  {
    code: 'JNB',
    name: 'Johannesburg',
    city: 'Johannesburg',
    country: 'South Africa',
    region: 'Africa',
    timezone: 'GMT+2',
    terminals: ['A', 'B'],
    gatesPerTerminal: { A: 15, B: 14 },
    status: 'operational',
    coordinates: { lat: -26.1367, lng: 28.2411 }
  },
  {
    code: 'CPT',
    name: 'Cape Town',
    city: 'Cape Town',
    country: 'South Africa',
    region: 'Africa',
    timezone: 'GMT+2',
    terminals: ['1', '2'],
    gatesPerTerminal: { '1': 15, '2': 14 },
    status: 'operational',
    coordinates: { lat: -33.9715, lng: 18.6021 }
  },
  {
    code: 'DUR',
    name: 'Durban',
    city: 'Durban',
    country: 'South Africa',
    region: 'Africa',
    timezone: 'GMT+2',
    terminals: ['1'],
    gatesPerTerminal: { '1': 15 },
    status: 'operational',
    coordinates: { lat: -29.6144, lng: 31.1197 }
  },
  {
    code: 'PLZ',
    name: 'Port Elizabeth',
    city: 'Port Elizabeth',
    country: 'South Africa',
    region: 'Africa',
    timezone: 'GMT+2',
    terminals: ['1'],
    gatesPerTerminal: { '1': 10 },
    status: 'operational',
    coordinates: { lat: -33.9849, lng: 25.6173 }
  },
  {
    code: 'BFN',
    name: 'Bloemfontein',
    city: 'Bloemfontein',
    country: 'South Africa',
    region: 'Africa',
    timezone: 'GMT+2',
    terminals: ['1'],
    gatesPerTerminal: { '1': 8 },
    status: 'operational',
    coordinates: { lat: -29.0927, lng: 26.3023 }
  }
]

// Group airports by country for easier management
export const airportsByCountry = AIRPORTS.reduce((acc, airport) => {
  if (!acc[airport.country]) {
    acc[airport.country] = []
  }
  acc[airport.country].push(airport)
  return acc
}, {} as Record<string, Airport[]>)

// Create region-based grouping for better organization
export const airportsByRegion = AIRPORTS.reduce((acc, airport) => {
  if (!acc[airport.region]) {
    acc[airport.region] = []
  }
  acc[airport.region].push(airport)
  return acc
}, {} as Record<string, Airport[]>)

// Utility functions
export const getAllAirports = (): Airport[] => {
  return AIRPORTS
}

export const getAirportByCode = (code: string): Airport | undefined => {
  return AIRPORTS.find(airport => airport.code === code)
}

export const getRegions = (): string[] => {
  return Object.keys(airportsByRegion)
}

export const getCountries = (): string[] => {
  return Object.keys(airportsByCountry)
}

export const getAirportsByRegion = (region: string): Airport[] => {
  return airportsByRegion[region] || []
}

export const getAirportsByCountry = (country: string): Airport[] => {
  return airportsByCountry[country] || []
}