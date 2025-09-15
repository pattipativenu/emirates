export function RealTimeChart() {
  return (
    <div className="col-span-2 bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-dark-border p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Network Performance (on-time, delays, cancellations)
      </h3>
      <div className="h-32 flex items-end justify-between space-x-2">
        <svg className="w-full h-full" viewBox="0 0 400 120">
          <polyline
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2"
            points="0,80 50,60 100,70 150,50 200,65 250,45 300,55 350,40 400,50"
          />
          <polyline
            fill="none"
            stroke="#EF4444"
            strokeWidth="2"
            points="0,90 50,85 100,95 150,80 200,88 250,75 300,82 350,70 400,75"
          />
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            points="0,100 50,95 100,105 150,90 200,98 250,85 300,92 350,80 400,85"
          />
        </svg>
      </div>
    </div>
  )
}