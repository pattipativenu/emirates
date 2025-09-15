import { Link, useLocation } from 'react-router-dom'
import { useNavigation } from '@/context/NavigationContext'

export function Navigation() {
  const location = useLocation()
  const { isCollapsed, toggleNavigation } = useNavigation()
  
  const primaryOperationsItems = [
    {
      name: 'Home',
      path: '/',
      active: location.pathname === '/',
      badge: null,
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      name: 'AI Agent',
      path: '/ai-agent',
      active: location.pathname === '/ai-agent',
      badge: null,
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
        </svg>
      )
    },
    {
      name: 'Alerts Center',
      path: '/alerts-center',
      active: location.pathname === '/alerts-center',
      badge: '24',
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      )
    },
    {
      name: 'Simulations',
      path: '/simulations',
      active: location.pathname === '/simulations',
      badge: null,
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
    {
      name: 'Recommendations',
      path: '/recommendations',
      active: location.pathname === '/recommendations',
      badge: '3',
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      )
    },
    {
      name: 'Crew Hub',
      path: '/crew-hub',
      active: location.pathname === '/crew-hub',
      badge: null,
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
    {
      name: 'Aircraft Tracker',
      path: '/aircraft-tracker',
      active: location.pathname === '/aircraft-tracker',
      badge: null,
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      )
    },
    {
      name: 'Station Ops',
      path: '/station-ops',
      active: location.pathname === '/station-ops',
      badge: null,
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    }
  ]

  const secondaryItems = [
    {
      name: 'Schedule Manager',
      path: '/schedule-manager',
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      name: 'Ops Brief Generator',
      path: '/ops-brief-generator',
      icon: (
        <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    }
  ]



  return (
    <div className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900 text-white z-50 flex flex-col shadow-2xl border-r border-blue-800/30 transition-all duration-300 ${
      isCollapsed ? 'w-20' : 'w-72'
    }`}>
      {/* Header with Emirates Logo and Title */}
      <div className="border-b border-blue-700/50 flex-shrink-0 bg-gradient-to-r from-blue-800/50 to-transparent">
        {isCollapsed ? (
          /* Collapsed Header Layout */
          <div className="flex flex-col items-center p-3 space-y-3">
            {/* Emirates Logo */}
            <div>
              <img
                src="https://xkhjuiwdqguozwtctpjc.supabase.co/storage/v1/object/public/emirates/images/logo%20.png"
                alt="Emirates Logo"
                className="w-12 h-12 object-contain"
                style={{ 
                  background: 'transparent', 
                  border: 'none',
                  boxShadow: 'none',
                  outline: 'none',
                  filter: 'brightness(1.1) contrast(1.2)',
                  mixBlendMode: 'normal'
                }}
              />
            </div>
            
            {/* Toggle Button - X Mark */}
            <button
              onClick={toggleNavigation}
              className="p-2 rounded-2xl bg-blue-700/40 hover:bg-blue-600/60 transition-colors duration-200 group"
              title="Expand Navigation"
            >
              <div className="w-4 h-4 flex flex-col justify-center items-center">
                <div className="w-3 h-0.5 bg-white rotate-45 translate-y-0.5"></div>
                <div className="w-3 h-0.5 bg-white -rotate-45 -translate-y-0.5"></div>
              </div>
            </button>
          </div>
        ) : (
          /* Expanded Header Layout */
          <div className="flex items-center justify-between p-4">
            {/* Emirates Logo */}
            <div className="flex items-center space-x-4">
              <div>
                <img
                  src="https://xkhjuiwdqguozwtctpjc.supabase.co/storage/v1/object/public/emirates/images/logo%20.png"
                  alt="Emirates Logo"
                  className="w-20 h-20 object-contain"
                  style={{ 
                    background: 'transparent', 
                    border: 'none',
                    boxShadow: 'none',
                    outline: 'none',
                    filter: 'brightness(1.1) contrast(1.2)',
                    mixBlendMode: 'normal'
                  }}
                />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">AI Ops Dashboard</h1>
              </div>
            </div>
            
            {/* Toggle Button - Hamburger Menu */}
            <button
              onClick={toggleNavigation}
              className="p-2 rounded-2xl bg-blue-700/40 hover:bg-blue-600/60 transition-colors duration-200 group"
              title="Collapse Navigation"
            >
              <div className="w-5 h-5 flex flex-col justify-center items-center space-y-1">
                <div className="w-4 h-0.5 bg-white"></div>
                <div className="w-4 h-0.5 bg-white"></div>
                <div className="w-4 h-0.5 bg-white"></div>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Content */}
      <div className="flex-1 overflow-y-auto">
        <div className={`${isCollapsed ? 'p-2' : 'p-6'}`}>
          {/* Primary Operations Heading */}
          <div className="mb-6">
            {!isCollapsed && (
              <h3 className="text-sm font-bold text-blue-300/90 uppercase tracking-wider px-4 mb-4 flex items-center">
                <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                Primary Operations
              </h3>
            )}
            <nav className="space-y-2">
              {primaryOperationsItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className={`group relative flex items-center ${isCollapsed ? 'justify-center px-3 py-3 mx-2' : 'justify-between px-5 py-4'} text-sm font-medium rounded-2xl transition-all duration-200 ${item.active
                    ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg'
                    : 'text-blue-100 hover:bg-blue-700/40 hover:text-white hover:shadow-md'
                    }`}
                  title={isCollapsed ? item.name : ''}
                >
                  <div className={`flex items-center ${isCollapsed ? '' : 'space-x-4'}`}>
                    <div className="transition-transform duration-200 group-hover:scale-105">
                      {item.icon}
                    </div>
                    {!isCollapsed && <span className="font-medium">{item.name}</span>}
                  </div>
                  {!isCollapsed && item.badge && (
                    <div className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                      {item.badge}
                    </div>
                  )}
                  {isCollapsed && item.badge && (
                    <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold shadow-lg">
                      {item.badge}
                    </div>
                  )}
                </Link>
              ))}
            </nav>
          </div>

          {/* Secondary Tools Heading */}
          <div className="mt-10">
            {!isCollapsed && (
              <h3 className="text-sm font-bold text-blue-300/90 uppercase tracking-wider px-4 mb-4 flex items-center">
                <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                Secondary Tools
              </h3>
            )}
            <nav className="space-y-2">
              {secondaryItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className={`group flex items-center ${isCollapsed ? 'justify-center px-3 py-3 mx-2' : 'space-x-4 px-5 py-4'} text-sm font-medium text-blue-200/80 hover:bg-blue-700/40 hover:text-white rounded-2xl transition-all duration-200`}
                  title={isCollapsed ? item.name : ''}
                >
                  <div className="transition-transform duration-200 group-hover:scale-105">
                    {item.icon}
                  </div>
                  {!isCollapsed && <span>{item.name}</span>}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Admin & Config - Enhanced Bottom Section */}
      <div className={`${isCollapsed ? 'p-2' : 'p-6'} flex-shrink-0`}>
        <Link
          to="/admin-config"
          className={`block bg-gradient-to-r from-blue-700/60 to-blue-800/60 backdrop-blur-sm rounded-2xl ${isCollapsed ? 'p-3 mx-2' : 'p-6'} border border-blue-600/40 hover:border-blue-500/60 transition-all duration-200 cursor-pointer group ${
            location.pathname === '/admin-config' ? 'bg-gradient-to-r from-red-600 to-red-700 border-red-500/60' : ''
          }`}
        >
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-4'}`}>
            <div className={`${isCollapsed ? 'w-8 h-8' : 'w-12 h-12'} bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg`}>
              <svg className={`${isCollapsed ? 'w-4 h-4' : 'w-6 h-6'} text-white`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            {!isCollapsed && (
              <div>
                <h4 className="text-base font-bold text-white">Admin & Configuration</h4>
              </div>
            )}
          </div>
        </Link>
      </div>
    </div>
  )
}