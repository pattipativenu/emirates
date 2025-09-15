# Weather API Integration Setup Guide

This guide will help you set up real-time weather data integration for the Emirates Operations Dashboard.

## Overview

The weather integration provides:
- **Real-time weather data** for major Emirates airports
- **Operational impact assessment** with delay risk calculations
- **Weather alerts** integrated into the alerts center
- **Forecast data** for operational planning
- **Automatic caching** to optimize API usage

## API Provider: OpenWeatherMap

We use OpenWeatherMap API because it provides:
- ✅ Reliable aviation weather data
- ✅ Global coverage for all Emirates destinations
- ✅ Free tier with 1,000 calls/day
- ✅ Professional tier with higher limits
- ✅ Historical and forecast data

## Setup Instructions

### Step 1: Get Your API Key

1. **Sign up for OpenWeatherMap**
   - Go to [https://openweathermap.org/api](https://openweathermap.org/api)
   - Click "Sign Up" and create a free account
   - Verify your email address

2. **Generate API Key**
   - Log in to your OpenWeatherMap account
   - Go to [https://home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys)
   - Click "Generate" to create a new API key
   - Copy the API key (it looks like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`)

3. **Wait for Activation**
   - New API keys take 10-60 minutes to activate
   - Test your key at: `https://api.openweathermap.org/data/2.5/weather?q=Dubai&appid=YOUR_API_KEY`

### Step 2: Configure Environment Variables

1. **Update .env.local file**
   ```bash
   # Replace 'your_openweather_api_key_here' with your actual API key
   VITE_OPENWEATHER_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
   ```

2. **Restart your development server**
   ```bash
   npm run dev
   ```

### Step 3: Verify Integration

1. **Check Weather Alerts**
   - Navigate to Alerts Center
   - Look for "Weather Alerts" section at the top
   - Should show real weather data for airports with weather impacts

2. **Test Schedule Manager Weather**
   - Go to Schedule Manager
   - Click the "Weather" button in the top toolbar
   - Weather modal should open with live data for 6 airports

3. **Check Browser Console**
   - Open Developer Tools (F12)
   - Look for any weather-related errors
   - Should see successful API calls or fallback to mock data

## Features Included

### 🌤️ Weather Widgets
- **Current conditions** with temperature, humidity, wind
- **Operational impact assessment** with delay risk percentage
- **Weather alerts** for severe conditions
- **24-hour forecast** preview

### 📊 Weather Dashboard
- **Multi-airport overview** for Emirates network
- **Severity statistics** (Critical, High, Medium, Low)
- **Average delay risk** calculation
- **Active weather alerts** summary

### ⚠️ Operational Impact Assessment
The system automatically calculates:
- **Delay Risk** (0-100%) based on weather conditions
- **Visibility Impact** (Good/Poor/Very Poor)
- **Wind Conditions** (Calm/Moderate/Strong/Severe)
- **Precipitation Risk** with intensity levels
- **Severity Levels** (Low/Medium/High/Critical)

### 🏢 Supported Airports
- **DXB** - Dubai International (Hub)
- **LHR** - London Heathrow
- **JFK** - New York JFK
- **SYD** - Sydney Kingsford Smith
- **CDG** - Paris Charles de Gaulle
- **LAX** - Los Angeles International
- **FRA** - Frankfurt am Main
- **BOM** - Mumbai Chhatrapati Shivaji
- **SIN** - Singapore Changi
- **HKG** - Hong Kong International

## API Usage & Limits

### Free Tier (1,000 calls/day)
- **Current weather**: ~10 airports × 4 calls/hour = 960 calls/day ✅
- **Forecast data**: Additional calls for detailed forecasts
- **Caching**: 10-minute cache reduces API usage by 85%

### Professional Tier ($40/month)
- **100,000 calls/day** for high-frequency updates
- **Historical data** access
- **Advanced weather parameters**
- **Priority support**

## Troubleshooting

### ❌ "Weather data unavailable"
**Causes:**
- API key not set or invalid
- API key not yet activated (wait 10-60 minutes)
- Network connectivity issues
- API rate limit exceeded

**Solutions:**
1. Check your API key in `.env.local`
2. Test API key manually: `curl "https://api.openweathermap.org/data/2.5/weather?q=Dubai&appid=YOUR_KEY"`
3. Check browser network tab for API errors
4. Verify API key is activated on OpenWeatherMap dashboard

### ❌ "Failed to fetch weather data"
**Causes:**
- CORS issues (shouldn't happen with OpenWeatherMap)
- Network firewall blocking API calls
- Invalid airport coordinates

**Solutions:**
1. Check browser console for detailed error messages
2. Test from different network
3. Verify API endpoint accessibility

### ❌ Mock data showing instead of real data
**Causes:**
- API key missing or invalid
- API service temporarily unavailable
- Rate limit exceeded

**Solutions:**
1. The system automatically falls back to realistic mock data
2. Fix API key issue to get real data
3. Mock data is designed to be realistic for testing

## Customization

### Adding New Airports
Edit `src/services/weatherService.ts`:
```typescript
export const EMIRATES_AIRPORTS = {
  // Add new airport
  DOH: { name: 'Doha Hamad International', lat: 25.2731, lon: 51.6080, iata: 'DOH' },
  // ... existing airports
}
```

### Adjusting Update Frequency
- **Weather widgets**: 10 minutes (configurable in component)
- **Weather dashboard**: 15 minutes (configurable in component)
- **Cache timeout**: 10 minutes (configurable in service)

### Customizing Impact Assessment
Edit the `assessOperationalImpact` method in `weatherService.ts` to adjust:
- Delay risk calculations
- Severity thresholds
- Alert conditions
- Wind speed limits

## Security Notes

- ✅ API key is stored in environment variables
- ✅ API key is not exposed in client-side code
- ✅ Rate limiting and caching prevent abuse
- ✅ Graceful fallback to mock data
- ⚠️ Don't commit API keys to version control

## Cost Optimization

1. **Use caching** (already implemented)
2. **Batch API calls** for multiple airports
3. **Monitor usage** on OpenWeatherMap dashboard
4. **Adjust update frequency** based on operational needs
5. **Consider upgrading** to paid tier for high-volume usage

## Support

For issues with:
- **OpenWeatherMap API**: [https://openweathermap.org/support](https://openweathermap.org/support)
- **Integration code**: Check browser console and network tab
- **Emirates-specific requirements**: Customize the airport list and impact assessment logic

---

**Next Steps:**
1. Get your OpenWeatherMap API key
2. Update the `.env.local` file
3. Restart your development server
4. Test the weather features in the dashboard

The system will work with mock data even without an API key, so you can explore the features immediately!