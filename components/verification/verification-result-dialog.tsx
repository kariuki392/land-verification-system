"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Shield, AlertTriangle, CheckCircle, XCircle, Info, TrendingUp, Clock } from "lucide-react"

interface VerificationRequest {
  id: string
  request_type: string
  ai_confidence_score: number
  fraud_risk_score: number
  verification_result: {
    verification_status: string
    findings: Array<{
      category: string
      description: string
      severity: string
      confidence: number
      details: any
    }>
    recommendations: string[]
  }
  flags: string[]
  land_titles: {
    title_number: string
    property_address: string
    current_owner: string
  }
  completed_at: string
}

interface VerificationResultDialogProps {
  request: VerificationRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function VerificationResultDialog({ request, open, onOpenChange }: VerificationResultDialogProps) {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />
      default:
        return <Info className="h-4 w-4 text-slate-500" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200"
      case "error":
        return "bg-red-50 text-red-700 border-red-200"
      case "warning":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      case "info":
        return "bg-blue-50 text-blue-700 border-blue-200"
      default:
        return "bg-slate-50 text-slate-700 border-slate-200"
    }
  }

  const getVerificationStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "suspicious":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case "fraudulent":
        return <XCircle className="h-5 w-5 text-red-600" />
      case "inconclusive":
        return <Clock className="h-5 w-5 text-slate-600" />
      default:
        return <Info className="h-5 w-5 text-slate-600" />
    }
  }

  const getVerificationStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800"
      case "suspicious":
        return "bg-yellow-100 text-yellow-800"
      case "fraudulent":
        return "bg-red-100 text-red-800"
      case "inconclusive":
        return "bg-slate-100 text-slate-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const getRiskLevel = (riskScore: number) => {
    if (riskScore >= 80) return "Critical"
    if (riskScore >= 60) return "High"
    if (riskScore >= 30) return "Medium"
    return "Low"
  }

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 80) return "text-red-600"
    if (riskScore >= 60) return "text-orange-600"
    if (riskScore >= 30) return "text-yellow-600"
    return "text-green-600"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            AI Verification Results
          </DialogTitle>
          <DialogDescription>Detailed analysis for {request.land_titles.title_number}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Property Info */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h3 className="font-medium text-slate-900 mb-2">Property Information</h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">Title:</span> {request.land_titles.title_number}
              </p>
              <p>
                <span className="font-medium">Address:</span> {request.land_titles.property_address}
              </p>
              <p>
                <span className="font-medium">Owner:</span> {request.land_titles.current_owner}
              </p>
              <p>
                <span className="font-medium">Completed:</span> {new Date(request.completed_at).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Overall Results */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-1">{request.ai_confidence_score.toFixed(1)}%</div>
              <div className="text-sm text-slate-600 mb-2">AI Confidence</div>
              <Progress value={request.ai_confidence_score} className="h-2" />
            </div>

            <div className="text-center p-4 border rounded-lg">
              <div className={`text-2xl font-bold mb-1 ${getRiskColor(request.fraud_risk_score)}`}>
                {request.fraud_risk_score.toFixed(1)}%
              </div>
              <div className="text-sm text-slate-600 mb-2">Fraud Risk</div>
              <Progress value={request.fraud_risk_score} className="h-2" />
            </div>

            <div className="text-center p-4 border rounded-lg">
              <div className={`text-2xl font-bold mb-1 ${getRiskColor(request.fraud_risk_score)}`}>
                {getRiskLevel(request.fraud_risk_score)}
              </div>
              <div className="text-sm text-slate-600">Risk Level</div>
            </div>
          </div>

          {/* Verification Status */}
          <div className="flex items-center justify-center p-4 border rounded-lg">
            <Badge
              className={`${getVerificationStatusColor(request.verification_result.verification_status)} text-lg px-4 py-2`}
            >
              <div className="flex items-center gap-2">
                {getVerificationStatusIcon(request.verification_result.verification_status)}
                <span className="capitalize">{request.verification_result.verification_status}</span>
              </div>
            </Badge>
          </div>

          {/* Flags */}
          {request.flags && request.flags.length > 0 && (
            <div>
              <h3 className="font-medium text-slate-900 mb-3">Risk Flags</h3>
              <div className="flex flex-wrap gap-2">
                {request.flags.map((flag, index) => (
                  <Badge key={index} variant="destructive">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {flag.replace("_", " ")}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Detailed Findings */}
          <div>
            <h3 className="font-medium text-slate-900 mb-4">Detailed Analysis</h3>
            <div className="space-y-4">
              {request.verification_result.findings.map((finding, index) => (
                <div key={index} className={`p-4 border rounded-lg ${getSeverityColor(finding.severity)}`}>
                  <div className="flex items-start gap-3">
                    {getSeverityIcon(finding.severity)}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{finding.category}</h4>
                        <div className="text-sm">Confidence: {finding.confidence.toFixed(1)}%</div>
                      </div>
                      <p className="text-sm mb-2">{finding.description}</p>

                      {/* Additional Details */}
                      {finding.details && Object.keys(finding.details).length > 0 && (
                        <div className="text-xs space-y-1 mt-2 p-2 bg-white/50 rounded">
                          {Object.entries(finding.details).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="font-medium">{key.replace("_", " ")}:</span>
                              <span>{typeof value === "object" ? JSON.stringify(value) : String(value)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Recommendations */}
          <div>
            <h3 className="font-medium text-slate-900 mb-3">Recommendations</h3>
            <div className="space-y-2">
              {request.verification_result.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">{recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
