import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Navigation } from '@/components/common/Navigation'
import { Header } from '@/components/common/Header'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { NavigationProvider, useNavigation } from '@/context/NavigationContext'
import { 
  Homepage, 
  AIAgentPage, 
  AlertsCenterPage, 
  SimulationsPage, 
  RecommendationsPage, 
  CrewHubPage, 
  AircraftTrackerPage, 
  StationOpsPage, 
  ScheduleManagerPage, 
  OpsBriefGeneratorPage,
  AdminConfigPage 
} from '@/pages'

function AppContent() {
  const { isCollapsed } = useNavigation()
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Fixed Navigation Sidebar */}
      <Navigation />
      
      {/* Main Content Area with dynamic left margin based on navigation state */}
      <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-72'}`}>
          <div className="min-h-screen flex flex-col">
            <Routes>
              <Route path="/" element={
                <>
                  <Header />
                  <div className="flex-1 overflow-y-auto">
                    <Homepage />
                  </div>
                </>
              } />
              <Route path="/ai-agent" element={
                <div className="flex-1 overflow-hidden">
                  <AIAgentPage />
                </div>
              } />
              <Route path="/alerts-center" element={
                <div className="flex-1 overflow-y-auto">
                  <AlertsCenterPage />
                </div>
              } />
              <Route path="/simulations" element={
                <div className="flex-1 overflow-y-auto">
                  <SimulationsPage />
                </div>
              } />
              <Route path="/recommendations" element={
                <div className="flex-1 overflow-y-auto">
                  <RecommendationsPage />
                </div>
              } />
              <Route path="/crew-hub" element={
                <div className="flex-1 overflow-y-auto">
                  <CrewHubPage />
                </div>
              } />
              <Route path="/aircraft-tracker" element={
                <div className="flex-1 overflow-y-auto">
                  <AircraftTrackerPage />
                </div>
              } />
              <Route path="/station-ops" element={
                <div className="flex-1 overflow-y-auto">
                  <StationOpsPage />
                </div>
              } />
              <Route path="/schedule-manager" element={
                <div className="flex-1 overflow-hidden">
                  <ScheduleManagerPage />
                </div>
              } />
              <Route path="/ops-brief-generator" element={
                <div className="flex-1 overflow-y-auto">
                  <OpsBriefGeneratorPage />
                </div>
              } />
              <Route path="/admin-config" element={
                <div className="flex-1 overflow-y-auto">
                  <AdminConfigPage />
                </div>
              } />
            </Routes>
          </div>
        </div>
      </div>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <NavigationProvider>
        <Router>
          <AppContent />
        </Router>
      </NavigationProvider>
    </ErrorBoundary>
  )
}

export default App