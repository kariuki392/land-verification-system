import { createClient } from "@/lib/supabase/server"
import { BlockchainService } from "@/lib/blockchain/blockchain-service"

export interface VerificationRequest {
  id: string
  title_id: string
  request_type: string
  user_id: string
}

export interface LandTitle {
  id: string
  title_number: string
  property_address: string
  current_owner: string
  previous_owner?: string
  property_type: string
  assessed_value: number
  deed_date: string
  recording_date: string
  recording_number: string
  notary_name: string
  county: string
  state: string
  status: string
  liens?: string
  encumbrances?: string
  tax_status: string
}

export interface VerificationResult {
  overall_confidence: number
  fraud_risk_score: number
  risk_level: "low" | "medium" | "high" | "critical"
  verification_status: "verified" | "suspicious" | "fraudulent" | "inconclusive"
  findings: VerificationFinding[]
  recommendations: string[]
  flags: string[]
}

export interface VerificationFinding {
  category: string
  description: string
  severity: "info" | "warning" | "error" | "critical"
  confidence: number
  details: Record<string, any>
}

export class AIVerificationEngine {
  private supabase = createClient()
  private blockchainService = new BlockchainService()

  async processVerificationRequest(requestId: string): Promise<VerificationResult> {
    try {
      // Get verification request and associated land title
      const { data: request, error: requestError } = await this.supabase
        .from("verification_requests")
        .select(`
          *,
          land_titles (*)
        `)
        .eq("id", requestId)
        .single()

      if (requestError || !request) {
        throw new Error("Verification request not found")
      }

      const landTitle = request.land_titles as LandTitle

      // Update status to processing
      await this.supabase.from("verification_requests").update({ status: "in_progress" }).eq("id", requestId)

      // Run AI verification based on request type
      let result: VerificationResult

      switch (request.request_type) {
        case "ownership_verification":
          result = await this.verifyOwnership(landTitle)
          break
        case "lien_check":
          result = await this.checkLiens(landTitle)
          break
        case "fraud_assessment":
          result = await this.assessFraud(landTitle)
          break
        case "full_verification":
          result = await this.fullVerification(landTitle)
          break
        default:
          throw new Error("Unknown verification type")
      }

      // Save results to database
      await this.saveVerificationResults(requestId, landTitle.id, result)

      return result
    } catch (error) {
      console.error("Verification processing error:", error)

      // Update status to failed
      await this.supabase.from("verification_requests").update({ status: "failed" }).eq("id", requestId)

      throw error
    }
  }

  private async verifyOwnership(landTitle: LandTitle): Promise<VerificationResult> {
    const findings: VerificationFinding[] = []
    const flags: string[] = []
    let fraudRiskScore = 0

    // Check ownership consistency
    const ownershipCheck = this.analyzeOwnershipHistory(landTitle)
    findings.push(ownershipCheck)
    if (ownershipCheck.severity === "error") fraudRiskScore += 25

    // Verify deed information
    const deedCheck = this.validateDeedInformation(landTitle)
    findings.push(deedCheck)
    if (deedCheck.severity === "error") fraudRiskScore += 20

    // Check recording information
    const recordingCheck = this.validateRecordingInfo(landTitle)
    findings.push(recordingCheck)
    if (recordingCheck.severity === "error") fraudRiskScore += 15

    // Notary verification
    const notaryCheck = this.verifyNotaryInformation(landTitle)
    findings.push(notaryCheck)
    if (notaryCheck.severity === "error") fraudRiskScore += 10

    const overallConfidence = Math.max(0, 100 - fraudRiskScore)
    const riskLevel = this.calculateRiskLevel(fraudRiskScore)

    if (fraudRiskScore > 50) flags.push("high_fraud_risk")
    if (fraudRiskScore > 75) flags.push("critical_risk")

    return {
      overall_confidence: overallConfidence,
      fraud_risk_score: fraudRiskScore,
      risk_level: riskLevel,
      verification_status: fraudRiskScore < 30 ? "verified" : fraudRiskScore < 60 ? "suspicious" : "fraudulent",
      findings,
      recommendations: this.generateRecommendations(fraudRiskScore, findings),
      flags,
    }
  }

  private async checkLiens(landTitle: LandTitle): Promise<VerificationResult> {
    const findings: VerificationFinding[] = []
    const flags: string[] = []
    let fraudRiskScore = 0

    // Analyze existing liens
    const lienAnalysis = this.analyzeLiens(landTitle)
    findings.push(lienAnalysis)
    if (lienAnalysis.severity === "error") fraudRiskScore += 30

    // Check tax status
    const taxCheck = this.analyzeTaxStatus(landTitle)
    findings.push(taxCheck)
    if (taxCheck.severity === "error") fraudRiskScore += 25

    // Cross-reference with public records (simulated)
    const publicRecordsCheck = this.crossReferencePublicRecords(landTitle)
    findings.push(publicRecordsCheck)
    if (publicRecordsCheck.severity === "error") fraudRiskScore += 20

    const overallConfidence = Math.max(0, 100 - fraudRiskScore)
    const riskLevel = this.calculateRiskLevel(fraudRiskScore)

    if (landTitle.liens && landTitle.liens.length > 0) flags.push("liens_present")
    if (landTitle.tax_status === "delinquent") flags.push("tax_delinquent")

    return {
      overall_confidence: overallConfidence,
      fraud_risk_score: fraudRiskScore,
      risk_level: riskLevel,
      verification_status: fraudRiskScore < 25 ? "verified" : fraudRiskScore < 50 ? "suspicious" : "fraudulent",
      findings,
      recommendations: this.generateRecommendations(fraudRiskScore, findings),
      flags,
    }
  }

  private async assessFraud(landTitle: LandTitle): Promise<VerificationResult> {
    const findings: VerificationFinding[] = []
    const flags: string[] = []
    let fraudRiskScore = 0

    // Pattern analysis for suspicious activities
    const patternAnalysis = this.analyzePatterns(landTitle)
    findings.push(patternAnalysis)
    fraudRiskScore += patternAnalysis.details.risk_contribution || 0

    // Document authenticity check
    const authenticityCheck = this.checkDocumentAuthenticity(landTitle)
    findings.push(authenticityCheck)
    fraudRiskScore += authenticityCheck.details.risk_contribution || 0

    // Timeline analysis
    const timelineCheck = this.analyzeTimeline(landTitle)
    findings.push(timelineCheck)
    fraudRiskScore += timelineCheck.details.risk_contribution || 0

    // Value assessment
    const valueCheck = this.assessPropertyValue(landTitle)
    findings.push(valueCheck)
    fraudRiskScore += valueCheck.details.risk_contribution || 0

    // Geographic analysis
    const geoCheck = this.analyzeGeographicFactors(landTitle)
    findings.push(geoCheck)
    fraudRiskScore += geoCheck.details.risk_contribution || 0

    const overallConfidence = Math.max(0, 100 - fraudRiskScore)
    const riskLevel = this.calculateRiskLevel(fraudRiskScore)

    if (fraudRiskScore > 60) flags.push("high_fraud_indicators")
    if (fraudRiskScore > 80) flags.push("critical_fraud_risk")
    if (landTitle.status === "disputed") flags.push("ownership_dispute")

    return {
      overall_confidence: overallConfidence,
      fraud_risk_score: fraudRiskScore,
      risk_level: riskLevel,
      verification_status: fraudRiskScore < 20 ? "verified" : fraudRiskScore < 50 ? "suspicious" : "fraudulent",
      findings,
      recommendations: this.generateRecommendations(fraudRiskScore, findings),
      flags,
    }
  }

  private async fullVerification(landTitle: LandTitle): Promise<VerificationResult> {
    // Combine all verification types for comprehensive analysis
    const ownershipResult = await this.verifyOwnership(landTitle)
    const lienResult = await this.checkLiens(landTitle)
    const fraudResult = await this.assessFraud(landTitle)

    // Aggregate results
    const allFindings = [...ownershipResult.findings, ...lienResult.findings, ...fraudResult.findings]
    const allFlags = [...new Set([...ownershipResult.flags, ...lienResult.flags, ...fraudResult.flags])]

    const avgFraudScore =
      (ownershipResult.fraud_risk_score + lienResult.fraud_risk_score + fraudResult.fraud_risk_score) / 3
    const avgConfidence =
      (ownershipResult.overall_confidence + lienResult.overall_confidence + fraudResult.overall_confidence) / 3

    const riskLevel = this.calculateRiskLevel(avgFraudScore)

    let verificationStatus: "verified" | "suspicious" | "fraudulent" | "inconclusive" = "verified"
    if (avgFraudScore > 70) verificationStatus = "fraudulent"
    else if (avgFraudScore > 40) verificationStatus = "suspicious"
    else if (avgConfidence < 60) verificationStatus = "inconclusive"

    return {
      overall_confidence: avgConfidence,
      fraud_risk_score: avgFraudScore,
      risk_level: riskLevel,
      verification_status: verificationStatus,
      findings: allFindings,
      recommendations: this.generateRecommendations(avgFraudScore, allFindings),
      flags: allFlags,
    }
  }

  // Analysis methods
  private analyzeOwnershipHistory(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 95
    let description = "Ownership history appears consistent"

    // Check for red flags in ownership
    if (!landTitle.previous_owner) {
      severity = "warning"
      confidence = 80
      description = "No previous owner information available"
    }

    if (landTitle.current_owner === landTitle.previous_owner) {
      severity = "error"
      confidence = 40
      description = "Current and previous owner are the same - potential data error"
    }

    return {
      category: "Ownership Analysis",
      description,
      severity,
      confidence,
      details: {
        current_owner: landTitle.current_owner,
        previous_owner: landTitle.previous_owner,
        risk_contribution: severity === "error" ? 25 : severity === "warning" ? 10 : 0,
      },
    }
  }

  private validateDeedInformation(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 90
    let description = "Deed information is valid"

    const deedDate = new Date(landTitle.deed_date)
    const recordingDate = new Date(landTitle.recording_date)
    const now = new Date()

    // Check if deed date is in the future
    if (deedDate > now) {
      severity = "critical"
      confidence = 20
      description = "Deed date is in the future - major red flag"
    }
    // Check if recording date is before deed date
    else if (recordingDate < deedDate) {
      severity = "error"
      confidence = 50
      description = "Recording date is before deed date - data inconsistency"
    }
    // Check if dates are too far apart
    else if (recordingDate.getTime() - deedDate.getTime() > 90 * 24 * 60 * 60 * 1000) {
      severity = "warning"
      confidence = 75
      description = "Long delay between deed and recording dates"
    }

    return {
      category: "Deed Validation",
      description,
      severity,
      confidence,
      details: {
        deed_date: landTitle.deed_date,
        recording_date: landTitle.recording_date,
        recording_number: landTitle.recording_number,
        risk_contribution: severity === "critical" ? 40 : severity === "error" ? 20 : severity === "warning" ? 5 : 0,
      },
    }
  }

  private validateRecordingInfo(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 85
    let description = "Recording information appears valid"

    // Check recording number format (basic validation)
    if (!landTitle.recording_number || landTitle.recording_number.length < 5) {
      severity = "error"
      confidence = 40
      description = "Invalid or missing recording number"
    }
    // Check for suspicious patterns
    else if (landTitle.recording_number.includes("000000") || landTitle.recording_number === "PENDING") {
      severity = "warning"
      confidence = 60
      description = "Recording number appears to be placeholder or temporary"
    }

    return {
      category: "Recording Validation",
      description,
      severity,
      confidence,
      details: {
        recording_number: landTitle.recording_number,
        county: landTitle.county,
        state: landTitle.state,
        risk_contribution: severity === "error" ? 15 : severity === "warning" ? 8 : 0,
      },
    }
  }

  private verifyNotaryInformation(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 80
    let description = "Notary information appears valid"

    if (!landTitle.notary_name || landTitle.notary_name.trim().length === 0) {
      severity = "error"
      confidence = 30
      description = "Missing notary information"
    }
    // Check for common placeholder names
    else if (["TBD", "PENDING", "N/A", "UNKNOWN"].includes(landTitle.notary_name.toUpperCase())) {
      severity = "warning"
      confidence = 50
      description = "Notary name appears to be placeholder"
    }

    return {
      category: "Notary Verification",
      description,
      severity,
      confidence,
      details: {
        notary_name: landTitle.notary_name,
        risk_contribution: severity === "error" ? 10 : severity === "warning" ? 5 : 0,
      },
    }
  }

  private analyzeLiens(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 90
    let description = "No liens detected"

    if (landTitle.liens && landTitle.liens.trim().length > 0) {
      const lienCount = landTitle.liens.split(",").length
      if (lienCount > 3) {
        severity = "error"
        confidence = 60
        description = `Multiple liens detected (${lienCount}) - high risk`
      } else if (lienCount > 1) {
        severity = "warning"
        confidence = 75
        description = `${lienCount} liens detected - moderate risk`
      } else {
        severity = "warning"
        confidence = 85
        description = "One lien detected - low risk"
      }
    }

    return {
      category: "Lien Analysis",
      description,
      severity,
      confidence,
      details: {
        liens: landTitle.liens,
        lien_count: landTitle.liens ? landTitle.liens.split(",").length : 0,
        risk_contribution: severity === "error" ? 30 : severity === "warning" ? 15 : 0,
      },
    }
  }

  private analyzeTaxStatus(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 95
    let description = "Tax status is current"

    if (landTitle.tax_status === "delinquent") {
      severity = "error"
      confidence = 70
      description = "Property taxes are delinquent - significant risk"
    } else if (landTitle.tax_status === "exempt") {
      severity = "info"
      confidence = 90
      description = "Property is tax exempt"
    }

    return {
      category: "Tax Status Analysis",
      description,
      severity,
      confidence,
      details: {
        tax_status: landTitle.tax_status,
        assessed_value: landTitle.assessed_value,
        risk_contribution: severity === "error" ? 25 : 0,
      },
    }
  }

  private crossReferencePublicRecords(landTitle: LandTitle): VerificationFinding {
    // Simulate cross-referencing with external databases
    const confidence = Math.random() * 20 + 75 // 75-95%
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let description = "Public records cross-reference successful"

    if (confidence < 80) {
      severity = "warning"
      description = "Some discrepancies found in public records"
    }

    return {
      category: "Public Records Verification",
      description,
      severity,
      confidence,
      details: {
        databases_checked: ["County Records", "State Database", "Tax Records"],
        match_confidence: confidence,
        risk_contribution: severity === "warning" ? 10 : 0,
      },
    }
  }

  private analyzePatterns(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 85
    let description = "No suspicious patterns detected"
    let riskContribution = 0

    // Check for rapid ownership changes
    const deedDate = new Date(landTitle.deed_date)
    const daysSinceDeed = (Date.now() - deedDate.getTime()) / (1000 * 60 * 60 * 24)

    if (daysSinceDeed < 30) {
      severity = "warning"
      confidence = 70
      description = "Recent ownership change - monitor for flipping patterns"
      riskContribution = 15
    }

    // Check for suspicious value patterns
    if (landTitle.assessed_value < 10000) {
      severity = "warning"
      confidence = 65
      description = "Unusually low assessed value - potential undervaluation"
      riskContribution += 10
    }

    return {
      category: "Pattern Analysis",
      description,
      severity,
      confidence,
      details: {
        days_since_deed: Math.round(daysSinceDeed),
        assessed_value: landTitle.assessed_value,
        risk_contribution: riskContribution,
      },
    }
  }

  private checkDocumentAuthenticity(landTitle: LandTitle): VerificationFinding {
    // Simulate document authenticity check
    const confidence = Math.random() * 15 + 80 // 80-95%
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let description = "Document authenticity verified"
    let riskContribution = 0

    if (confidence < 85) {
      severity = "warning"
      description = "Some concerns about document authenticity"
      riskContribution = 20
    }

    if (confidence < 75) {
      severity = "error"
      description = "Significant concerns about document authenticity"
      riskContribution = 35
    }

    return {
      category: "Document Authenticity",
      description,
      severity,
      confidence,
      details: {
        authenticity_score: confidence,
        checks_performed: ["Digital signature", "Watermark", "Format validation"],
        risk_contribution: riskContribution,
      },
    }
  }

  private analyzeTimeline(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 90
    let description = "Timeline analysis shows normal patterns"
    let riskContribution = 0

    const deedDate = new Date(landTitle.deed_date)
    const recordingDate = new Date(landTitle.recording_date)
    const daysBetween = (recordingDate.getTime() - deedDate.getTime()) / (1000 * 60 * 60 * 24)

    // Check for suspicious timing
    if (daysBetween < 0) {
      severity = "critical"
      confidence = 20
      description = "Recording date before deed date - major timeline issue"
      riskContribution = 40
    } else if (daysBetween > 180) {
      severity = "warning"
      confidence = 70
      description = "Unusually long delay between deed and recording"
      riskContribution = 15
    }

    return {
      category: "Timeline Analysis",
      description,
      severity,
      confidence,
      details: {
        days_between_deed_recording: Math.round(daysBetween),
        deed_date: landTitle.deed_date,
        recording_date: landTitle.recording_date,
        risk_contribution: riskContribution,
      },
    }
  }

  private assessPropertyValue(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 85
    let description = "Property value appears reasonable"
    let riskContribution = 0

    // Basic value assessment (in a real system, this would use market data)
    if (landTitle.assessed_value <= 0) {
      severity = "error"
      confidence = 30
      description = "Invalid property value"
      riskContribution = 25
    } else if (landTitle.assessed_value < 5000) {
      severity = "warning"
      confidence = 60
      description = "Unusually low property value - potential red flag"
      riskContribution = 15
    } else if (landTitle.assessed_value > 10000000) {
      severity = "warning"
      confidence = 70
      description = "Unusually high property value - verify accuracy"
      riskContribution = 10
    }

    return {
      category: "Value Assessment",
      description,
      severity,
      confidence,
      details: {
        assessed_value: landTitle.assessed_value,
        property_type: landTitle.property_type,
        risk_contribution: riskContribution,
      },
    }
  }

  private analyzeGeographicFactors(landTitle: LandTitle): VerificationFinding {
    let severity: "info" | "warning" | "error" | "critical" = "info"
    let confidence = 90
    let description = "Geographic factors appear normal"
    let riskContribution = 0

    // Check for high-risk areas (simulated)
    const highRiskCounties = ["Cook", "Wayne", "Miami-Dade"]
    if (highRiskCounties.includes(landTitle.county)) {
      severity = "warning"
      confidence = 75
      description = "Property located in area with higher fraud rates"
      riskContribution = 10
    }

    return {
      category: "Geographic Analysis",
      description,
      severity,
      confidence,
      details: {
        county: landTitle.county,
        state: landTitle.state,
        risk_area: highRiskCounties.includes(landTitle.county),
        risk_contribution: riskContribution,
      },
    }
  }

  private calculateRiskLevel(fraudScore: number): "low" | "medium" | "high" | "critical" {
    if (fraudScore >= 80) return "critical"
    if (fraudScore >= 60) return "high"
    if (fraudScore >= 30) return "medium"
    return "low"
  }

  private generateRecommendations(fraudScore: number, findings: VerificationFinding[]): string[] {
    const recommendations: string[] = []

    if (fraudScore >= 80) {
      recommendations.push("CRITICAL: Do not proceed with transaction without thorough manual review")
      recommendations.push("Recommend legal consultation before proceeding")
      recommendations.push("Consider additional third-party verification")
    } else if (fraudScore >= 60) {
      recommendations.push("HIGH RISK: Manual review strongly recommended")
      recommendations.push("Verify all documentation with issuing authorities")
      recommendations.push("Consider additional due diligence")
    } else if (fraudScore >= 30) {
      recommendations.push("MODERATE RISK: Additional verification recommended")
      recommendations.push("Review flagged items carefully")
    } else {
      recommendations.push("LOW RISK: Standard due diligence sufficient")
      recommendations.push("Proceed with normal verification processes")
    }

    // Add specific recommendations based on findings
    const criticalFindings = findings.filter((f) => f.severity === "critical")
    const errorFindings = findings.filter((f) => f.severity === "error")

    if (criticalFindings.length > 0) {
      recommendations.push("Address critical issues immediately before proceeding")
    }

    if (errorFindings.length > 0) {
      recommendations.push("Resolve data errors and inconsistencies")
    }

    return recommendations
  }

  private async saveVerificationResults(requestId: string, titleId: string, result: VerificationResult): Promise<void> {
    // Update verification request
    await this.supabase
      .from("verification_requests")
      .update({
        status: "completed",
        ai_confidence_score: result.overall_confidence,
        fraud_risk_score: result.fraud_risk_score,
        verification_result: {
          verification_status: result.verification_status,
          findings: result.findings,
          recommendations: result.recommendations,
        },
        flags: result.flags,
        completed_at: new Date().toISOString(),
      })
      .eq("id", requestId)

    // Create fraud assessment record
    await this.supabase.from("fraud_assessments").insert({
      verification_request_id: requestId,
      title_id: titleId,
      risk_score: result.fraud_risk_score,
      risk_level: result.risk_level,
      risk_factors: result.findings.map((f) => f.category),
      ai_analysis: {
        findings: result.findings,
        verification_status: result.verification_status,
      },
      red_flags: result.flags,
      recommendations: result.recommendations.join("; "),
      confidence_level: result.overall_confidence,
    })

    try {
      await this.blockchainService.recordVerification({
        verification_request_id: requestId,
        title_id: titleId,
        verification_status: result.verification_status,
        confidence_score: result.overall_confidence,
        fraud_risk_score: result.fraud_risk_score,
        risk_level: result.risk_level,
        findings_hash: this.blockchainService.generateHash(JSON.stringify(result.findings)),
        metadata: {
          request_type: "verification",
          timestamp: new Date().toISOString(),
          flags: result.flags,
        },
      })
    } catch (error) {
      console.error("Failed to record verification to blockchain:", error)
      // Continue execution even if blockchain recording fails
    }
  }
}
