import { Globe } from "@/components/ui/globe"
import { AIRPORTS } from "@/data/airportData"

export function GlobeDemo() {
  return (
    <div className="relative flex size-full max-w-lg items-center justify-center overflow-hidden rounded-lg border bg-gradient-to-b from-gray-50 to-white px-40 pb-40 pt-8 md:pb-60 md:shadow-xl">
      <div className="absolute top-8 left-8 right-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Emirates Global Network</h2>
        <p className="text-sm text-gray-600">Interactive view of {AIRPORTS.length} destinations worldwide</p>
      </div>
      
      <Globe className="top-28" />
      
      <div className="pointer-events-none absolute inset-0 h-full bg-[radial-gradient(circle_at_50%_200%,rgba(0,0,0,0.05),rgba(255,255,255,0))]" />
      
      {/* Status Legend */}
      <div className="absolute bottom-8 left-8 bg-white bg-opacity-95 rounded-lg p-4 shadow-lg border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Network Status</h3>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span>Emirates Network - Active Routes</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>Major Hubs</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
            <span>Regional Airports</span>
          </div>
        </div>
      </div>
    </div>
  )
}