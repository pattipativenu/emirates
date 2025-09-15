export function StatusIndicator() {
  return (
    <div className="flex items-center space-x-3 bg-green-50 px-4 py-2 rounded-xl border border-green-200">
      <div className="relative">
        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 w-3 h-3 bg-green-400 rounded-full animate-ping opacity-75"></div>
      </div>
      <div>
        <div className="text-sm font-semibold text-green-800">All Systems Connected</div>
        <div className="text-xs text-green-600">Last updated: just now</div>
      </div>
    </div>
  )
}