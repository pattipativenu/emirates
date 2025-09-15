import React, { createContext, useContext, useState, ReactNode } from 'react'
import { sanitizeHtml } from '@/utils/sanitization'

interface NavigationContextType {
  currentPage: string
  setCurrentPage: (page: string) => void
  breadcrumbs: Array<{ label: string; path: string }>
  setBreadcrumbs: (breadcrumbs: Array<{ label: string; path: string }>) => void
  pageTitle: string
  setPageTitle: (title: string) => void
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined)

interface NavigationProviderProps {
  children: ReactNode
}

export function SecureNavigationProvider({ children }: NavigationProviderProps) {
  const [currentPage, setCurrentPageState] = useState('dashboard')
  const [breadcrumbs, setBreadcrumbsState] = useState<Array<{ label: string; path: string }>>([])
  const [pageTitle, setPageTitleState] = useState('Emirates PulseOps')

  // Secure wrapper functions that sanitize inputs
  const setCurrentPage = (page: string) => {
    const sanitizedPage = sanitizeHtml(page)
    setCurrentPageState(sanitizedPage)
  }

  const setBreadcrumbs = (newBreadcrumbs: Array<{ label: string; path: string }>) => {
    const sanitizedBreadcrumbs = newBreadcrumbs.map(breadcrumb => ({
      label: sanitizeHtml(breadcrumb.label),
      path: sanitizeHtml(breadcrumb.path)
    }))
    setBreadcrumbsState(sanitizedBreadcrumbs)
  }

  const setPageTitle = (title: string) => {
    const sanitizedTitle = sanitizeHtml(title)
    setPageTitleState(sanitizedTitle)
    // Also update document title securely
    document.title = sanitizedTitle
  }

  const value: NavigationContextType = {
    currentPage,
    setCurrentPage,
    breadcrumbs,
    setBreadcrumbs,
    pageTitle,
    setPageTitle
  }

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  )
}

export function useSecureNavigation() {
  const context = useContext(NavigationContext)
  if (context === undefined) {
    throw new Error('useSecureNavigation must be used within a SecureNavigationProvider')
  }
  return context
}