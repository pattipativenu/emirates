import { RiskLevel } from '@/types/simulation'

export const getRiskColor = (risk: RiskLevel): string => {
  switch (risk) {
    case 'high': return 'bg-red-100 text-red-800 border-red-200'
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'low': return 'bg-green-100 text-green-800 border-green-200'
    default: return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

export const getRiskIcon = (risk: RiskLevel) => {
  switch (risk) {
    case 'high': return 'AlertTriangle'
    case 'medium': return 'Clock'
    case 'low': return 'CheckCircle'
    default: return 'Clock'
  }
}

export const generateRandomResults = () => ({
  delayReduction: Math.floor(Math.random() * 40) + 20,
  costSavings: Math.floor(Math.random() * 300000) + 150000,
  crewLegality: Math.floor(Math.random() * 10) + 90,
  aircraftUtilization: Math.floor(Math.random() * 15) + 80
})

export const getRecommendedActions = (riskAssessment: any): string[] => {
  const actions = []
  
  if (riskAssessment.scheduleIntegrity === 'high') {
    actions.push('Implement 30-minute buffer between critical flights')
  }
  if (riskAssessment.crewCompliance === 'medium' || riskAssessment.crewCompliance === 'high') {
    actions.push('Reassign crew from non-critical routes')
  }
  if (riskAssessment.passengerDisruption === 'high') {
    actions.push('Activate passenger rebooking protocols')
  }
  if (riskAssessment.operationalCost === 'high') {
    actions.push('Consider gate reassignment to reduce ground time')
  }
  
  actions.push('Delay non-essential maintenance by 2 hours')
  actions.push('Activate backup crew for peak hours')
  
  return actions
}