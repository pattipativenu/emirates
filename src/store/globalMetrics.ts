// Global metrics store to ensure data consistency across all components
class GlobalMetricsStore {
  private static instance: GlobalMetricsStore
  private listeners: Array<() => void> = []
  
  // Core metrics that should be consistent across all components
  private metrics = {
    totalFlights: 787,
    activeAircraft: 410, // Between 250-600
    onTimeFlights: 0,
    delayedFlights: 0,
    cancelledFlights: 0,
    onTimePercentage: 0,
    delayedPercentage: 0,
    cancelledPercentage: 0,
    avgTurnaround: 43,
    topRoute: 'DXB-LHR',
    topDelayedRoute: 'DXB-JFK',
    healthScore: 87,
    networkEfficiency: 88,
    crewCoverage: 98,
    availableCrew: 1240,
    totalAircraft: 285
  }

  private constructor() {
    this.calculatePercentages()
    this.startRealTimeUpdates()
  }

  static getInstance(): GlobalMetricsStore {
    if (!GlobalMetricsStore.instance) {
      GlobalMetricsStore.instance = new GlobalMetricsStore()
    }
    return GlobalMetricsStore.instance
  }

  private calculatePercentages() {
    // Calculate on-time flights (85-95% of total)
    const onTimeRate = 0.85 + Math.random() * 0.1 // 85-95%
    this.metrics.onTimeFlights = Math.round(this.metrics.totalFlights * onTimeRate)
    
    // Calculate delayed flights (3-12% of total)
    const delayRate = 0.03 + Math.random() * 0.09 // 3-12%
    this.metrics.delayedFlights = Math.round(this.metrics.totalFlights * delayRate)
    
    // Calculate cancelled flights (remaining)
    this.metrics.cancelledFlights = this.metrics.totalFlights - this.metrics.onTimeFlights - this.metrics.delayedFlights
    
    // Calculate percentages
    this.metrics.onTimePercentage = Math.round((this.metrics.onTimeFlights / this.metrics.totalFlights) * 100)
    this.metrics.delayedPercentage = Math.round((this.metrics.delayedFlights / this.metrics.totalFlights) * 100)
    this.metrics.cancelledPercentage = Math.round((this.metrics.cancelledFlights / this.metrics.totalFlights) * 100)
  }

  private startRealTimeUpdates() {
    setInterval(() => {
      // Keep total flights around 790 (±10)
      this.metrics.totalFlights = Math.max(780, Math.min(800, 
        this.metrics.totalFlights + Math.floor((Math.random() - 0.5) * 4)
      ))
      
      // Keep active aircraft between 250-600
      this.metrics.activeAircraft = Math.max(250, Math.min(600,
        this.metrics.activeAircraft + Math.floor((Math.random() - 0.5) * 10)
      ))
      
      // Update turnaround time (35-50 minutes)
      this.metrics.avgTurnaround = Math.max(35, Math.min(50,
        this.metrics.avgTurnaround + (Math.random() - 0.5) * 2
      ))
      
      // Update health score (75-95)
      this.metrics.healthScore = Math.max(75, Math.min(95,
        this.metrics.healthScore + (Math.random() - 0.5) * 1
      ))
      
      // Update network efficiency (80-95)
      this.metrics.networkEfficiency = Math.max(80, Math.min(95,
        this.metrics.networkEfficiency + (Math.random() - 0.5) * 1
      ))
      
      // Recalculate flight percentages
      this.calculatePercentages()
      
      // Notify all listeners
      this.notifyListeners()
    }, 20000) // Update every 20 seconds
  }

  subscribe(callback: () => void) {
    this.listeners.push(callback)
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback)
    }
  }

  private notifyListeners() {
    this.listeners.forEach(callback => callback())
  }

  getMetrics() {
    return { ...this.metrics }
  }
}

export const globalMetrics = GlobalMetricsStore.getInstance()