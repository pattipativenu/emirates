import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCrewData } from '@/hooks/useCrewData'
import { useCrewWellness } from '@/hooks/useCrewWellness'
import { useRegionalData } from '@/hooks/useRegionalData'
import { RegionSelector } from '@/components/crew/RegionSelector'

import { WellnessMetrics } from '@/components/crew/WellnessMetrics'
import type { CrewMember, CrewFilter } from '@/services/crewSupabaseService'

export function CrewHubPage() {

  const [selectedCrew, setSelectedCrew] = useState<CrewMember | null>(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Regional data hook
  const { 
    regions, 
    selectedRegion, 
    setSelectedRegion,
    loading: regionalLoading 
  } = useRegionalData()

  // Crew data filters
  const crewFilters = useMemo((): CrewFilter => {
    const filters: CrewFilter = {}
    
    if (selectedRegion) {
      filters.regions = [selectedRegion]
    }
    
    if (filterStatus !== 'all') {
      const statusMap: Record<string, string> = {
        'onduty': 'On Duty',
        'available': 'Available',
        'rest': 'Rest',
        'unavailable': 'Unavailable'
      }
      filters.statuses = [statusMap[filterStatus]]
    }
    
    return filters
  }, [selectedRegion, filterStatus])

  // Crew data hook with filters
  const { 
    crewMembers, 
    loading: crewLoading, 
    error: crewError,
    refreshData 
  } = useCrewData(crewFilters)

  // Wellness data for selected crew member
  const { 
    wellnessMetrics, 
    loading: wellnessLoading 
  } = useCrewWellness(selectedCrew?.id || '')

  // Pagination calculations
  const totalPages = Math.ceil(crewMembers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedCrewMembers = crewMembers.slice(startIndex, endIndex)

  // Reset to first page when filters change
  const resetPagination = () => setCurrentPage(1)

  // Handle loading and error states
  if (crewError) {
    return (
      <div className="p-8 bg-gradient-to-br from-gray-50 to-white min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error loading crew data</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{crewError}</p>
                </div>
                <div className="mt-4">
                  <button
                    onClick={refreshData}
                    className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On Duty': return 'bg-green-100 text-green-800'
      case 'Available': return 'bg-blue-100 text-blue-800'
      case 'Rest': return 'bg-yellow-100 text-yellow-800'
      case 'Rest Period': return 'bg-yellow-100 text-yellow-800'
      case 'Unavailable': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getFatigueColor = (level: number) => {
    if (level < 30) return 'bg-green-500'
    if (level < 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Crew Hub</h1>
                <p className="text-gray-600">Crew management and scheduling operations</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={refreshData}
                disabled={crewLoading}
                className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                {crewLoading ? 'Refreshing...' : 'Refresh Data'}
              </button>
              <Link to="/schedule-manager" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Schedule Manager
              </Link>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <RegionSelector
              regions={regions}
              selectedRegion={selectedRegion}
              onRegionChange={(region) => {
                setSelectedRegion(region)
                resetPagination()
              }}
              loading={regionalLoading}
            />
            
            <select 
              value={filterStatus} 
              onChange={(e) => {
                setFilterStatus(e.target.value)
                resetPagination()
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="onduty">On Duty</option>
              <option value="available">Available</option>
              <option value="rest">Rest</option>
              <option value="unavailable">Unavailable</option>
            </select>

            {selectedRegion && (
              <div className="text-sm text-gray-600">
                Showing crew in <span className="font-medium">{selectedRegion}</span>
              </div>
            )}
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">On Duty</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">
                {crewLoading ? (
                  <div className="h-8 bg-gray-300 rounded animate-pulse"></div>
                ) : (
                  crewMembers.filter(c => c.status === 'On Duty').length
                )}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Available</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">
                {crewLoading ? (
                  <div className="h-8 bg-gray-300 rounded animate-pulse"></div>
                ) : (
                  crewMembers.filter(c => c.status === 'Available').length
                )}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Rest</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">
                {crewLoading ? (
                  <div className="h-8 bg-gray-300 rounded animate-pulse"></div>
                ) : (
                  crewMembers.filter(c => c.status === 'Rest').length
                )}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-600">Unavailable</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mt-2">
                {crewLoading ? (
                  <div className="h-8 bg-gray-300 rounded animate-pulse"></div>
                ) : (
                  crewMembers.filter(c => c.status === 'Unavailable').length
                )}
              </div>
            </div>
          </div>
        </div>



        {/* Crew List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Crew Members ({crewLoading ? '...' : crewMembers.length})
              </h2>
              {totalPages > 1 && (
                <div className="text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(endIndex, crewMembers.length)} of {crewMembers.length}
                </div>
              )}
            </div>
          </div>
          
          {crewLoading ? (
            <div className="divide-y divide-gray-100">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-6 animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-300 rounded mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                    </div>
                    <div className="w-24 h-8 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : crewMembers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-gray-400 mb-4">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No crew members found</h3>
              <p className="text-gray-500">
                {selectedRegion 
                  ? `No crew members found in ${selectedRegion} region with the selected filters.`
                  : 'No crew members found with the selected filters.'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {paginatedCrewMembers.map((crew) => (
                <div key={crew.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {crew.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{crew.name}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{crew.position}</span>
                          <span>•</span>
                          <span>{crew.region}</span>
                          {crew.experience && (
                            <>
                              <span>•</span>
                              <span>{crew.experience}</span>
                            </>
                          )}
                          {crew.location && (
                            <>
                              <span>•</span>
                              <span>📍 {crew.location}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(crew.status)}`}>
                          {crew.status}
                        </div>
                        {crew.currentFlight && (
                          <div className="text-sm text-gray-600 mt-1">Flight: {crew.currentFlight}</div>
                        )}
                      </div>
                      <button 
                        onClick={() => setSelectedCrew(crew)}
                        className="text-blue-600 hover:text-blue-700 font-medium px-4 py-2 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Pagination Controls */}
          {totalPages > 1 && !crewLoading && crewMembers.length > 0 && (
            <div className="p-6 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="text-sm text-gray-500">
                    ({itemsPerPage} per page)
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    First
                  </button>
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-2 text-sm font-medium rounded-md ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Last
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Crew Detail Modal */}
        {selectedCrew && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Crew Member Details</h2>
                <button 
                  onClick={() => setSelectedCrew(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Basic Information */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {selectedCrew.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{selectedCrew.name}</h3>
                      <p className="text-gray-600">
                        {selectedCrew.position} • {selectedCrew.region}
                        {selectedCrew.experience && ` • ${selectedCrew.experience}`}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Current Status</label>
                      <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${getStatusColor(selectedCrew.status)}`}>
                        {selectedCrew.status}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Current Flight</label>
                      <p className="text-gray-900 mt-1">{selectedCrew.currentFlight || 'Not assigned'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Location</label>
                      <p className="text-gray-900 mt-1">{selectedCrew.location || 'Not specified'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Next Duty</label>
                      <p className="text-gray-900 mt-1">{selectedCrew.nextDuty.toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Rest Compliance</label>
                      <p className={`mt-1 ${selectedCrew.restCompliance ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedCrew.restCompliance ? '✓ Compliant' : '✗ Non-compliant'}
                      </p>
                    </div>
                    {selectedCrew.flightHours && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Flight Hours</label>
                        <p className="text-gray-900 mt-1">{selectedCrew.flightHours}h</p>
                      </div>
                    )}
                  </div>

                  {selectedCrew.certifications && selectedCrew.certifications.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Certifications</label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedCrew.certifications.map((cert: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedCrew.contactInfo && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Contact Information</label>
                      <div className="mt-2 space-y-1 text-sm text-gray-700">
                        {selectedCrew.contactInfo.phone && (
                          <div>Phone: {selectedCrew.contactInfo.phone}</div>
                        )}
                        {selectedCrew.contactInfo.email && (
                          <div>Email: {selectedCrew.contactInfo.email}</div>
                        )}
                        {selectedCrew.contactInfo.emergencyContact && (
                          <div>Emergency: {selectedCrew.contactInfo.emergencyContact}</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Wellness Data - Only shown in crew details modal */}
                <div>
                  <WellnessMetrics
                    crewMember={selectedCrew}
                    wellnessMetrics={wellnessMetrics}
                    showTrends={true}
                    realTimeUpdates={true}
                    loading={wellnessLoading}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  onClick={() => setSelectedCrew(null)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <Link 
                  to="/schedule-manager" 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Edit Schedule
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}