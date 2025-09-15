import { OperationalHealthCard } from '@/components/dashboard/OperationalHealthCard'
import { LiveAlertsPanel } from '@/components/dashboard/LiveAlertsPanel'
import { NetworkPerformanceChart } from '@/components/dashboard/NetworkPerformanceChart'
import { TodaysSummary } from '@/components/dashboard/TodaysSummary'
import { MetricsGrid } from '@/components/dashboard/MetricsGrid'
import { RevenueImpact } from '@/components/dashboard/RevenueImpact'
import { CrewAvailability } from '@/components/dashboard/CrewAvailability'

export function Homepage() {
  return (
    <main className="p-4 md:p-8 space-y-8 md:space-y-10 bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-100 min-h-screen">
      {/* Hero Section - Aircraft Image */}
      <div className="animate-fadeIn">
        <OperationalHealthCard />
      </div>

      {/* Live Alerts Section */}
      <div className="animate-fadeIn" style={{ animationDelay: '200ms' }}>
        <LiveAlertsPanel />
      </div>

      {/* Main Dashboard Row - Network Performance & Today's Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8 animate-fadeIn" style={{ animationDelay: '400ms' }}>
        <div className="xl:col-span-2">
          <NetworkPerformanceChart />
        </div>
        <div className="xl:col-span-1">
          <TodaysSummary />
        </div>
      </div>

      {/* Crew Availability Section */}
      <div className="animate-fadeIn" style={{ animationDelay: '600ms' }}>
        <CrewAvailability />
      </div>

      {/* Operations Metrics Row - Resource Utilization, Passenger Flow & Fuel Efficiency */}
      <div className="animate-fadeIn" style={{ animationDelay: '700ms' }}>
        <MetricsGrid />
      </div>

      {/* Revenue Impact Row */}
      <div className="animate-fadeIn" style={{ animationDelay: '800ms' }}>
        <RevenueImpact />
      </div>

      {/* Footer Spacer */}
      <div className="h-8"></div>
    </main>
  )
}