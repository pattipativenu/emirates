import React from 'react'
import { Play, RotateCcw, Save, Download, CheckCircle } from 'lucide-react'

interface SimulationHeaderProps {
  isCompleted: boolean
  isRunning: boolean
  onReset: () => void
  onRun: () => void
}

export const SimulationHeader = React.memo(({ isCompleted, isRunning, onReset, onRun }: SimulationHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center space-x-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${isCompleted ? 'from-green-500 to-green-600' : 'from-purple-500 to-purple-600'} rounded-2xl flex items-center justify-center shadow-lg`}>
          {isCompleted ? <CheckCircle className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white" />}
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isCompleted ? 'Simulation Results' : 'Operational Simulation'}
          </h1>
          <p className="text-gray-600">
            {isCompleted ? 'Analysis complete - Review findings and recommendations' : 'Configure and run operational scenarios'}
          </p>
        </div>
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={onReset}
          className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-2xl hover:bg-gray-50 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Scenario</span>
        </button>
        
        {isCompleted ? (
          <>
            <button className="flex items-center space-x-2 px-4 py-2 text-blue-600 border border-blue-300 rounded-2xl hover:bg-blue-50 transition-colors">
              <Save className="w-4 h-4" />
              <span>Save Scenario</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-colors">
              <Download className="w-4 h-4" />
              <span>Export Results</span>
            </button>
          </>
        ) : (
          <button
            onClick={onRun}
            disabled={isRunning}
            className="flex items-center space-x-2 px-6 py-2 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{isRunning ? 'Running...' : 'Run Simulation'}</span>
          </button>
        )}
      </div>
    </div>
  )
})