import { useState, useEffect } from 'react'
import { type CrewMember } from '@/services/crewSupabaseService'
import { Bot, AlertTriangle, MapPin, Users, TrendingUp } from 'lucide-react'

interface FatigueRiskAssessmentProps {
  crewMembers: CrewMember[]
  selectedRegion: string
}

interface RiskAssessment {
  crewId: string
  name: string
  position: string
  region: string
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
  riskScore: number
  factors: string[]
  recommendations: string[]
}

interface AIQuery {
  question: string
  response: string
  timestamp: Date
}

export function FatigueRiskAssessment({ crewMembers, selectedRegion }: FatigueRiskAssessmentProps) {
  const [riskAssessments, setRiskAssessments] = useState<RiskAssessment[]>([])
  const [aiQuery, setAiQuery] = useState<string>('')
  const [aiResponse, setAiResponse] = useState<AIQuery | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showRegionSelector, setShowRegionSelector] = useState(false)

  useEffect(() => {
    // Generate risk assessments for each crew member
    const assessments = crewMembers.map(crew => {
      const factors: string[] = []
      const recommendations: string[] = []
      let riskScore = 0

      // Generate unique metrics for each crew member
      const seedNum = parseInt(crew.id.split('_')[1] || '1') || 1
      const heartRate = crew.liveHeartRate || (70 + (seedNum % 15) + Math.sin(Date.now() / 30000) * 4)
      const sleepQuality = crew.sleepQuality || (70 + (seedNum % 25) + Math.sin(Date.now() / 120000) * 5)
      const stressLevel = crew.stressLevel || (30 + (seedNum % 25) + Math.cos(Date.now() / 80000) * 8)
      const sleepHours = 6 + (seedNum % 4)

      // Fatigue level assessment
      if (crew.fatigueLevel > 85) {
        factors.push('Critical fatigue level (>85%)')
        recommendations.push('Immediate rest period required')
        riskScore += 40
      } else if (crew.fatigueLevel > 70) {
        factors.push('High fatigue level (>70%)')
        recommendations.push('Extended rest break recommended')
        riskScore += 25
      } else if (crew.fatigueLevel > 50) {
        factors.push('Moderate fatigue level')
        recommendations.push('Monitor closely during duty')
        riskScore += 15
      }

      // Heart rate assessment
      if (heartRate > 100 || heartRate < 50) {
        factors.push('Abnormal heart rate detected')
        recommendations.push('Medical evaluation recommended')
        riskScore += 20
      } else if (heartRate > 90 || heartRate < 60) {
        factors.push('Heart rate outside optimal range')
        recommendations.push('Monitor cardiovascular stress')
        riskScore += 10
      }

      // Sleep quality assessment
      if (sleepQuality < 40) {
        factors.push('Poor sleep quality (<40%)')
        recommendations.push('Sleep hygiene counseling needed')
        riskScore += 20
      } else if (sleepQuality < 60) {
        factors.push('Below average sleep quality')
        recommendations.push('Review sleep patterns')
        riskScore += 10
      }

      // Stress level assessment
      if (stressLevel > 80) {
        factors.push('High stress levels (>80%)')
        recommendations.push('Stress management intervention')
        riskScore += 25
      } else if (stressLevel > 60) {
        factors.push('Elevated stress levels')
        recommendations.push('Stress reduction techniques')
        riskScore += 15
      }

      // Sleep hours assessment
      if (sleepHours < 6) {
        factors.push('Insufficient sleep duration (<6h)')
        recommendations.push('Ensure minimum 8 hours rest')
        riskScore += 15
      }

      // Rest compliance
      if (!crew.restCompliance) {
        factors.push('Rest period compliance violation')
        recommendations.push('Enforce mandatory rest periods')
        riskScore += 30
      }

      // Determine risk level
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
      if (riskScore >= 80) riskLevel = 'Critical'
      else if (riskScore >= 60) riskLevel = 'High'
      else if (riskScore >= 30) riskLevel = 'Medium'
      else riskLevel = 'Low'

      // Add general recommendations based on risk level
      if (riskLevel === 'Critical') {
        recommendations.unshift('IMMEDIATE ACTION REQUIRED - Remove from duty')
      } else if (riskLevel === 'High') {
        recommendations.unshift('High priority - Schedule immediate assessment')
      } else if (riskLevel === 'Medium') {
        recommendations.unshift('Monitor closely - Consider preventive measures')
      } else {
        recommendations.push('Continue regular monitoring')
      }

      return {
        crewId: crew.id,
        name: crew.name,
        position: crew.position,
        region: crew.region,
        riskLevel,
        riskScore: Math.min(riskScore, 100),
        factors: factors.length > 0 ? factors : ['No significant risk factors identified'],
        recommendations
      }
    })

    setRiskAssessments(assessments.sort((a, b) => b.riskScore - a.riskScore))
  }, [crewMembers])

  const handleAIQuery = async () => {
    if (!aiQuery.trim()) return

    setIsProcessing(true)
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    let response = ''

    if (aiQuery.toLowerCase().includes('crew fatigue risk') || aiQuery.toLowerCase().includes('fatigue risk today')) {
      if (selectedRegion === 'all') {
        setShowRegionSelector(true)
        response = "I'd be happy to help assess crew fatigue risks! Which region would you like me to analyze? Please select from: Germany, Australia, India, United Kingdom, United States, UAE, Singapore, or South Africa."
      } else {
        const regionCrew = riskAssessments.filter(crew => crew.region === selectedRegion)
        const highRiskCrew = regionCrew.filter(crew => crew.riskLevel === 'High' || crew.riskLevel === 'Critical')
        
        if (highRiskCrew.length === 0) {
          response = `Good news! No high-risk crew fatigue cases detected in ${selectedRegion} today. All ${regionCrew.length} crew members are within acceptable fatigue levels. Continue regular monitoring protocols.`
        } else {
          const criticalCrew = highRiskCrew.filter(crew => crew.riskLevel === 'Critical')
          response = `⚠️ FATIGUE RISK ALERT for ${selectedRegion}:\n\n`
          
          if (criticalCrew.length > 0) {
            response += `🔴 CRITICAL RISK (${criticalCrew.length} crew):\n`
            criticalCrew.forEach(crew => {
              response += `• ${crew.name} (${crew.position}) - Risk Score: ${crew.riskScore}%\n`
              response += `  Primary concerns: ${crew.factors.slice(0, 2).join(', ')}\n`
            })
            response += '\n'
          }

          const highRisk = highRiskCrew.filter(crew => crew.riskLevel === 'High')
          if (highRisk.length > 0) {
            response += `🟡 HIGH RISK (${highRisk.length} crew):\n`
            highRisk.forEach(crew => {
              response += `• ${crew.name} (${crew.position}) - Risk Score: ${crew.riskScore}%\n`
            })
          }

          response += `\n📋 IMMEDIATE ACTIONS REQUIRED:\n`
          response += `• Remove critical risk crew from duty immediately\n`
          response += `• Schedule medical evaluations for abnormal vitals\n`
          response += `• Implement enhanced rest protocols\n`
          response += `• Consider crew rotation adjustments`
        }
      }
    } else if (aiQuery.toLowerCase().includes('region')) {
      const availableRegions = [...new Set(riskAssessments.map(crew => crew.region))]
      response = `Available regions for fatigue risk assessment: ${availableRegions.join(', ')}. Please specify which region you'd like me to analyze.`
    } else {
      response = `I can help you assess crew fatigue risks. Try asking: "Are there any crew fatigue risks today?" or specify a region like "Show me fatigue risks in Germany."`
    }

    setAiResponse({
      question: aiQuery,
      response,
      timestamp: new Date()
    })
    setAiQuery('')
    setIsProcessing(false)
  }

  const handleRegionQuery = (region: string) => {
    setAiQuery(`Are there any crew fatigue risks in ${region} today?`)
    setShowRegionSelector(false)
    handleAIQuery()
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-green-600 bg-green-100 border-green-200'
      case 'Medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200'
      case 'High': return 'text-orange-600 bg-orange-100 border-orange-200'
      case 'Critical': return 'text-red-600 bg-red-100 border-red-200'
      default: return 'text-gray-600 bg-gray-100 border-gray-200'
    }
  }

  const getTopRiskCrew = () => {
    return riskAssessments.filter(crew => crew.riskLevel === 'High' || crew.riskLevel === 'Critical').slice(0, 5)
  }

  const topRiskCrew = getTopRiskCrew()

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">AI Fatigue Risk Assessment</h3>
            <p className="text-sm text-gray-500">Intelligent crew wellness monitoring and risk analysis</p>
          </div>
        </div>
      </div>

      {/* AI Query Interface */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3 mb-3">
          <Bot className="w-5 h-5 text-purple-600" />
          <span className="font-medium text-gray-900">Ask AI Assistant</span>
        </div>
        
        <div className="flex space-x-3">
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder="Ask: 'Are there any crew fatigue risks today?'"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            onKeyPress={(e) => e.key === 'Enter' && handleAIQuery()}
          />
          <button
            onClick={handleAIQuery}
            disabled={isProcessing || !aiQuery.trim()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing...' : 'Ask AI'}
          </button>
        </div>

        {/* Region Selector for AI */}
        {showRegionSelector && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm font-medium text-blue-900 mb-2">Select a region to analyze:</div>
            <div className="flex flex-wrap gap-2">
              {[...new Set(riskAssessments.map(crew => crew.region))].map(region => (
                <button
                  key={region}
                  onClick={() => handleRegionQuery(region)}
                  className="px-3 py-1 bg-blue-600 text-white text-sm rounded-full hover:bg-blue-700"
                >
                  {region}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI Response */}
        {aiResponse && (
          <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <Bot className="w-5 h-5 text-purple-600 mt-0.5" />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900 mb-1">AI Assistant Response</div>
                <div className="text-sm text-gray-700 whitespace-pre-line">{aiResponse.response}</div>
                <div className="text-xs text-gray-500 mt-2">
                  {aiResponse.timestamp.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Top Risk Crew */}
      {topRiskCrew.length > 0 && (
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span>High Risk Crew Members</span>
          </h4>
          
          <div className="space-y-3">
            {topRiskCrew.map((crew) => (
              <div key={crew.crewId} className={`border rounded-lg p-4 ${getRiskColor(crew.riskLevel)}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-white bg-opacity-50 rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium">
                          {crew.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">{crew.name}</div>
                      <div className="text-sm opacity-75">{crew.position} • {crew.region}</div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-lg">{crew.riskScore}%</div>
                    <div className="text-xs opacity-75">{crew.riskLevel} Risk</div>
                  </div>
                </div>

                <div className="mb-2">
                  <div className="text-sm font-medium mb-1">Risk Factors:</div>
                  <ul className="text-sm space-y-1">
                    {crew.factors.slice(0, 3).map((factor, index) => (
                      <li key={index} className="flex items-start space-x-1">
                        <span className="text-xs mt-1">•</span>
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-sm font-medium mb-1">Recommendations:</div>
                  <ul className="text-sm space-y-1">
                    {crew.recommendations.slice(0, 2).map((rec, index) => (
                      <li key={index} className="flex items-start space-x-1">
                        <span className="text-xs mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risk Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">
            {riskAssessments.filter(c => c.riskLevel === 'Critical').length}
          </div>
          <div className="text-sm text-red-600">Critical Risk</div>
        </div>
        
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">
            {riskAssessments.filter(c => c.riskLevel === 'High').length}
          </div>
          <div className="text-sm text-orange-600">High Risk</div>
        </div>
        
        <div className="text-center p-3 bg-yellow-50 rounded-lg">
          <div className="text-2xl font-bold text-yellow-600">
            {riskAssessments.filter(c => c.riskLevel === 'Medium').length}
          </div>
          <div className="text-sm text-yellow-600">Medium Risk</div>
        </div>
        
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {riskAssessments.filter(c => c.riskLevel === 'Low').length}
          </div>
          <div className="text-sm text-green-600">Low Risk</div>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500 text-center">
        Risk assessments updated in real-time based on multiple wellness indicators
      </div>
    </div>
  )
}