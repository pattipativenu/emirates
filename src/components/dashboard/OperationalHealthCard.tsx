import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { globalMetrics } from '@/store/globalMetrics'

export function OperationalHealthCard() {
  const [metrics, setMetrics] = useState(globalMetrics.getMetrics())

  // Subscribe to global metrics updates
  useEffect(() => {
    const unsubscribe = globalMetrics.subscribe(() => {
      setMetrics(globalMetrics.getMetrics())
    })
    return unsubscribe
  }, [])

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-lg">
      {/* Emirates Aircraft Background Image - Clean with no overlays */}
      <div className="relative h-[450px]">
        <img 
          src="https://xkhjuiwdqguozwtctpjc.supabase.co/storage/v1/object/public/emirates/images/Emirates%20HD%20Wallpaper%20Background%20Image.jpg"
          alt="Emirates Aircraft"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  )
}