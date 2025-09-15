import React from 'react'
import { Clock } from 'lucide-react'

interface ProfessionalHeaderProps {
  title: string
  subtitle?: string
  icon: React.ComponentType<{ className?: string }>
  iconGradient?: string
  children?: React.ReactNode
}

export const ProfessionalHeader: React.FC<ProfessionalHeaderProps> = ({
  title,
  subtitle,
  icon: Icon,
  iconGradient = 'from-red-600 via-red-500 to-orange-500',
  children
}) => {
  const currentTime = new Date().toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })

  return (
    <header className="bg-white/95 backdrop-blur-xl border-b border-gray-200/50 shadow-lg sticky top-0 z-50">
      <div className="px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <div className={`w-14 h-14 bg-gradient-to-br ${iconGradient} rounded-2xl flex items-center justify-center shadow-xl`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {title}
              </h1>
              {subtitle && (
                <div className="flex items-center space-x-3 text-sm text-gray-600 mt-2">
                  <span>{subtitle}</span>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span className="font-mono text-xs">{currentTime}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {children}
            
            <div className="flex items-center space-x-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 px-4 py-3 rounded-2xl text-sm font-medium shadow-sm border border-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-sm"></div>
              <span>Systems Online</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}