import { useState } from 'react'
import { SimulationSetup, RiskAssessment, SimulationResults } from '@/types/simulation'
import { defaultSimulationSetup, defaultRiskAssessment, mockSimulationResults } from '@/data/simulationData'
import { generateRandomResults } from '@/utils/simulationUtils'
import {
  SimulationHeader,
  ConfigurationPanel,
  TimelinePreview,
  ResultsPanel,
  RiskAssessmentPanel
} from '@/components/simulation'

export function SimulationsPage() {
  const [isSimulationRunning, setIsSimulationRunning] = useState(false)
  const [simulationCompleted, setSimulationCompleted] = useState(false)
  const [simulationSetup, setSimulationSetup] = useState<SimulationSetup>(defaultSimulationSetup)
  const [riskAssessment] = useState<RiskAssessment>(defaultRiskAssessment)
  const [simulationResults, setSimulationResults] = useState<SimulationResults>(mockSimulationResults)

  const runSimulation = () => {
    setIsSimulationRunning(true)

    setTimeout(() => {
      setIsSimulationRunning(false)
      setSimulationCompleted(true)

      const randomResults = generateRandomResults()
      setSimulationResults({
        ...simulationResults,
        ...randomResults
      })
    }, 3000)
  }

  const resetScenario = () => {
    setSimulationCompleted(false)
    setIsSimulationRunning(false)
    setSimulationSetup(defaultSimulationSetup)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white p-6">
      <div className="max-w-7xl mx-auto">
        <SimulationHeader
          isCompleted={simulationCompleted}
          isRunning={isSimulationRunning}
          onReset={resetScenario}
          onRun={runSimulation}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {simulationCompleted ? (
            <>
              {/* Results View */}
              <div className="lg:col-span-1">
                <RiskAssessmentPanel
                  riskAssessment={riskAssessment}
                  results={simulationResults}
                />
              </div>
              <div className="lg:col-span-2">
                <ResultsPanel results={simulationResults} />
              </div>
            </>
          ) : (
            <>
              {/* Setup View */}
              <div className="lg:col-span-2">
                <ConfigurationPanel
                  setup={simulationSetup}
                  onSetupChange={setSimulationSetup}
                />
              </div>
              <div className="lg:col-span-1">
                <TimelinePreview />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}