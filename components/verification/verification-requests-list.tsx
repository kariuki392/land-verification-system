"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Shield, AlertTriangle, CheckCircle, Clock, Eye, FileText, MapPin, User } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { VerificationResultDialog } from "./verification-result-dialog"

interface VerificationRequest {
  id: string
  request_type: string
  status: string
  priority: string
  ai_confidence_score: number | null
  fraud_risk_score: number | null
  verification_result: any
  flags: string[]
  notes: string | null
  requested_at: string
  completed_at: string | null
  land_titles: {
    title_number: string
    property_address: string
    current_owner: string
  }
  fraud_assessments: Array<{
    risk_score: number
    risk_level: string
    risk_factors: string[]
  }>
}

export function VerificationRequestsList() {
  const [requests, setRequests] = useState<VerificationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null)

  useEffect(() => {
    fetchRequests()
  }, [statusFilter, typeFilter])

  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== "all") params.append("status", statusFilter)
      if (typeFilter !== "all") params.append("requestType", typeFilter)

      const response = await fetch(`/api/verification-requests?${params}`)
      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests)
      } else {
        throw new Error("Failed to fetch requests")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />
      case "in_progress":
        return <Loader2 className="h-4 w-4 animate-spin" />
      case "completed":
        return <CheckCircle className="h-4 w-4" />
      case "failed":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 80) return "text-red-600"
    if (riskScore >= 60) return "text-orange-600"
    if (riskScore >= 30) return "text-yellow-600"
    return "text-green-600"
  }

  const getRiskLevel = (riskScore: number) => {
    if (riskScore >= 80) return "Critical"
    if (riskScore >= 60) return "High"
    if (riskScore >= 30) return "Medium"
    return "Low"
  }

  const formatRequestType = (type: string) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-slate-500 mr-2" />
        <span className="text-slate-600">Loading verification requests...</span>
      </div>
    )
  }

  if (error) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="ownership_verification">Ownership Verification</SelectItem>
            <SelectItem value="lien_check">Lien Check</SelectItem>
            <SelectItem value="fraud_assessment">Fraud Assessment</SelectItem>
            <SelectItem value="full_verification">Full Verification</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Requests List */}
      {requests.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <Shield className="h-12 w-12 mx-auto mb-4 text-slate-300" />
          <p>No verification requests found</p>
          <p className="text-sm">Start by searching for land titles and requesting verification</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-medium text-slate-900">{request.land_titles.title_number}</h3>
                    <Badge className={getStatusColor(request.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(request.status)}
                        <span className="capitalize">{request.status.replace("_", " ")}</span>
                      </div>
                    </Badge>
                    <Badge variant="outline">{formatRequestType(request.request_type)}</Badge>
                  </div>

                  <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{request.land_titles.property_address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>Owner: {request.land_titles.current_owner}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm text-slate-500">
                    {formatDistanceToNow(new Date(request.requested_at), { addSuffix: true })}
                  </p>
                  {request.completed_at && (
                    <p className="text-xs text-slate-400">
                      Completed {formatDistanceToNow(new Date(request.completed_at), { addSuffix: true })}
                    </p>
                  )}
                </div>
              </div>

              {/* AI Results */}
              {request.status === "completed" && request.ai_confidence_score !== null && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3 p-3 bg-slate-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-blue-600">{request.ai_confidence_score.toFixed(1)}%</div>
                    <div className="text-xs text-slate-600">AI Confidence</div>
                    <Progress value={request.ai_confidence_score} className="h-2 mt-1" />
                  </div>

                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getRiskColor(request.fraud_risk_score || 0)}`}>
                      {request.fraud_risk_score?.toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-600">Fraud Risk</div>
                    <Progress value={request.fraud_risk_score || 0} className="h-2 mt-1" />
                  </div>

                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getRiskColor(request.fraud_risk_score || 0)}`}>
                      {getRiskLevel(request.fraud_risk_score || 0)}
                    </div>
                    <div className="text-xs text-slate-600">Risk Level</div>
                  </div>
                </div>
              )}

              {/* Flags */}
              {request.flags && request.flags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {request.flags.map((flag, index) => (
                    <Badge key={index} variant="destructive" className="text-xs">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      {flag.replace("_", " ")}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-500">
                  Priority: <span className="capitalize">{request.priority}</span>
                  {request.notes && (
                    <span className="ml-4">
                      <FileText className="h-4 w-4 inline mr-1" />
                      Notes available
                    </span>
                  )}
                </div>

                {request.status === "completed" && (
                  <Button variant="outline" size="sm" onClick={() => setSelectedRequest(request)}>
                    <Eye className="h-4 w-4 mr-2" />
                    View Results
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verification Result Dialog */}
      {selectedRequest && (
        <VerificationResultDialog
          request={selectedRequest}
          open={!!selectedRequest}
          onOpenChange={(open) => !open && setSelectedRequest(null)}
        />
      )}
    </div>
  )
}
