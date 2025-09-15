import React from 'react'
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { RiskAssessment, RiskLevel } from '@/types/simulation'
import { getRiskColor, getRecommendedActions } from '@/utils/simulationUtils'

interface RiskAssessmentPanelProps {
  riskAssessment: RiskAssessment
  results: any
}

export const RiskAssessmentPanel = React.memo(({ riskAssessment, results }: RiskAssessmentPanelProps) => {
  const getRiskIcon = (risk: RiskLevel) => {
    switch (risk) {
      case 'high': return <AlertTriangle className="w-4 h-4" />
      case 'medium': return <Clock className="w-4 h-4" />
      case 'low': return <CheckCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const riskItems = [
    { key: 'scheduleIntegrity', label: 'Schedule Integrity', value: riskAssessment.scheduleIntegrity },
    { key: 'crewCompliance', label: 'Crew Compliance', value: riskAssessment.crewCompliance },
    { key: 'passengerDisruption', label: 'Passenger Disruption', value: riskAssessment.passengerDisruption },
    { key: 'passengerDistribution', label: 'Passenger Distribution', value: riskAssessment.passengerDistribution },
    { key: 'operationalCost', label: 'Operational Cost', value: riskAssessment.operationalCost }
  ]

  return (
    <div className="space-y-6">
      {/* Key Findings */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Findings</h3>
        <div className="space-y-4">
          <div className="p-4 bg-green-50 rounded-xl border border-green-200">
            <div className="text-2xl font-bold text-green-600">{results.delayReduction}%</div>
            <div className="text-sm text-green-800">Delay Reduction</div>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">${results.costSavings.toLocaleString()}</div>
            <div className="text-sm text-blue-800">Cost Savings</div>
          </div>
          <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
            <div className="text-2xl font-bold text-purple-600">{results.crewLegality}%</div>
            <div className="text-sm text-purple-800">Crew Legality</div>
          </div>
          <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
            <div className="text-2xl font-bold text-orange-600">{results.aircraftUtilization}%</div>
            <div className="text-sm text-orange-800">Aircraft Utilization</div>
          </div>
        </div>
      </div>

      {/* Risk Assessment */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Assessment</h3>
        <div className="space-y-3">
          {riskItems.map((item) => (
            <div key={item.key} className={`flex items-center justify-between p-3 rounded-xl border ${getRiskColor(item.value)}`}>
              <div className="flex items-center space-x-2">
                {getRiskIcon(item.value)}
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <span className="text-xs uppercase font-semibold">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Actions */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Actions</h3>
        <div className="space-y-3">
          {getRecommendedActions(riskAssessment).map((action, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-xl">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <span className="text-sm text-blue-900">{action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})