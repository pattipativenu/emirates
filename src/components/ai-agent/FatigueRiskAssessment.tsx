import { useState, useEffect } from 'react'
import { CrewSupabaseService, type CrewMember } from '@/services/crewSupabaseService'
import { AlertTriangle, Users, TrendingUp, TrendingDown } from 'lucide-react'

interface FatigueRiskData {
  crewId: string
  name: string
  position: string
  region: string
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
  riskScore: number
  factors: string[]
  recommendations: string[]
}

interface AIFatigueRiskAssessmentProps {
  region?: string
  onDataReady?: (data: FatigueRiskData[]) => void
}

export function AIFatigueRiskAssessment({ region, onDataReady }: AIFatigueRiskAssessmentProps) {
  const [riskAssessments, setRiskAssessments] = useState<FatigueRiskData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAndAssessRisks = async () => {
      try {
        setLoading(true)
        
        // Fetch crew data with optional region filter
        const filters = region ? { regions: [region] } : undefined
        const crewMembers = await CrewSupabaseService.getAllCrewMembers(filters)
        
        // Generate risk assessments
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

        const sortedAssessments = assessments.sort((a, b) => b.riskScore - a.riskScore)
        setRiskAssessments(sortedAssessments)
        
        // Notify parent component that data is ready
        if (onDataReady) {
          onDataReady(sortedAssessments)
        }
      } catch (error) {
        console.error('Error fetching fatigue risk data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAndAssessRisks()
  }, [region, onDataReady])

  // Generate AI response text based on the risk assessment data
  const generateAIResponse = (): string => {
    if (loading) return "Analyzing crew fatigue data..."
    
    const regionCrew = riskAssessments
    const highRiskCrew = regionCrew.filter(crew => crew.riskLevel === 'High' || crew.riskLevel === 'Critical')
    const criticalCrew = highRiskCrew.filter(crew => crew.riskLevel === 'Critical')
    
    if (highRiskCrew.length === 0) {
      return `✅ **FATIGUE RISK ASSESSMENT - ${region || 'ALL REGIONS'}**\n\nGood news! No high-risk crew fatigue cases detected today. All ${regionCrew.length} crew members are within acceptable fatigue levels.\n\n📊 **Summary:**\n• Total crew analyzed: ${regionCrew.length}\n• High risk crew: 0\n• Critical risk crew: 0\n• Average risk level: Low\n\n✅ **Recommendation:** Continue regular monitoring protocols.`
    }

    let response = `⚠️ **FATIGUE RISK ALERT - ${region || 'ALL REGIONS'}**\n\n`
    
    if (criticalCrew.length > 0) {
      response += `🔴 **CRITICAL RISK (${criticalCrew.length} crew):**\n`
      criticalCrew.forEach(crew => {
        response += `• **${crew.name}** (${crew.position}) - Risk Score: ${crew.riskScore}%\n`
        response += `  Primary concerns: ${crew.factors.slice(0, 2).join(', ')}\n`
      })
      response += '\n'
    }

    const highRisk = highRiskCrew.filter(crew => crew.riskLevel === 'High')
    if (highRisk.length > 0) {
      response += `🟡 **HIGH RISK (${highRisk.length} crew):**\n`
      highRisk.forEach(crew => {
        response += `• **${crew.name}** (${crew.position}) - Risk Score: ${crew.riskScore}%\n`
      })
      response += '\n'
    }

    response += `📊 **Summary:**\n`
    response += `• Total crew analyzed: ${regionCrew.length}\n`
    response += `• Critical risk: ${criticalCrew.length}\n`
    response += `• High risk: ${highRisk.length}\n`
    response += `• Medium risk: ${regionCrew.filter(c => c.riskLevel === 'Medium').length}\n`
    response += `• Low risk: ${regionCrew.filter(c => c.riskLevel === 'Low').length}\n\n`

    response += `🚨 **IMMEDIATE ACTIONS REQUIRED:**\n`
    response += `• Remove critical risk crew from duty immediately\n`
    response += `• Schedule medical evaluations for abnormal vitals\n`
    response += `• Implement enhanced rest protocols\n`
    response += `• Consider crew rotation adjustments\n\n`

    response += `📋 **Next Steps:**\n`
    response += `• Monitor high-risk crew every 2 hours\n`
    response += `• Review duty schedules for affected crew\n`
    response += `• Implement fatigue management protocols\n`
    response += `• Report to flight operations management`

    return response
  }

  return {
    loading,
    riskAssessments,
    generateAIResponse,
    summary: {
      total: riskAssessments.length,
      critical: riskAssessments.filter(c => c.riskLevel === 'Critical').length,
      high: riskAssessments.filter(c => c.riskLevel === 'High').length,
      medium: riskAssessments.filter(c => c.riskLevel === 'Medium').length,
      low: riskAssessments.filter(c => c.riskLevel === 'Low').length,
    }
  }
}

// Export the hook for use in AI Agent
export function useFatigueRiskAssessment(region?: string) {
  return AIFatigueRiskAssessment({ region })
}