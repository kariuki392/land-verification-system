"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertTriangle, CheckCircle, Clock, XCircle, Eye } from "lucide-react"

interface VerificationRequest {
  id: string
  title_id: string
  user_id: string
  request_type: string
  status: string
  ai_confidence_score?: number
  fraud_risk_score?: number
  flags?: string[]
  created_at: string
  completed_at?: string
  land_titles?: {
    title_number: string
    property_address: string
    current_owner: string
  }
  user_profiles?: {
    full_name: string
    email: string
    role: string
  }
}

export function AdminVerificationManagement() {
  const [requests, setRequests] = useState<VerificationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")
  const [riskFilter, setRiskFilter] = useState("all")

  useEffect(() => {
    fetchVerificationRequests()
  }, [])

  const fetchVerificationRequests = async () => {
    try {
      const response = await fetch("/api/admin/verification-requests")
      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error("Failed to fetch verification requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (requestId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/verification-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (response.ok) {
        setRequests(requests.map((req) => (req.id === requestId ? { ...req, status: newStatus } : req)))
      }
    } catch (error) {
      console.error("Failed to update status:", error)
    }
  }

  const filteredRequests = requests.filter((request) => {
    const matchesStatus = statusFilter === "all" || request.status === statusFilter
    const matchesRisk =
      riskFilter === "all" ||
      (riskFilter === "high" && (request.fraud_risk_score || 0) > 60) ||
      (riskFilter === "medium" && (request.fraud_risk_score || 0) > 30 && (request.fraud_risk_score || 0) <= 60) ||
      (riskFilter === "low" && (request.fraud_risk_score || 0) <= 30)

    return matchesStatus && matchesRisk
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-600" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      case "failed":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getRiskBadgeColor = (score: number) => {
    if (score >= 80) return "bg-red-100 text-red-800"
    if (score >= 60) return "bg-orange-100 text-orange-800"
    if (score >= 30) return "bg-yellow-100 text-yellow-800"
    return "bg-green-100 text-green-800"
  }

  const getRiskLevel = (score: number) => {
    if (score >= 80) return "CRITICAL"
    if (score >= 60) return "HIGH"
    if (score >= 30) return "MEDIUM"
    return "LOW"
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by risk level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="high">High Risk (60+)</SelectItem>
                <SelectItem value="medium">Medium Risk (30-60)</SelectItem>
                <SelectItem value="low">Low Risk (0-30)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Verification Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Requests ({filteredRequests.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No verification requests found matching your criteria.
              </div>
            ) : (
              filteredRequests.map((request) => (
                <div key={request.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(request.status)}
                        <Badge className={getStatusBadgeColor(request.status)}>{request.status.toUpperCase()}</Badge>
                        <span className="text-sm text-gray-600 capitalize">
                          {request.request_type.replace("_", " ")}
                        </span>
                        {request.fraud_risk_score !== undefined && (
                          <Badge className={getRiskBadgeColor(request.fraud_risk_score)}>
                            {getRiskLevel(request.fraud_risk_score)} RISK
                          </Badge>
                        )}
                        {request.flags && request.flags.length > 0 && (
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Title: </span>
                          <span className="font-medium">{request.land_titles?.title_number || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Requested by: </span>
                          <span className="font-medium">{request.user_profiles?.full_name || "Unknown"}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Property: </span>
                          <span>{request.land_titles?.property_address || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Created: </span>
                          <span>{new Date(request.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {request.ai_confidence_score !== undefined && (
                        <div className="mt-2 text-sm">
                          <span className="text-gray-600">AI Confidence: </span>
                          <span className="font-medium">{request.ai_confidence_score}%</span>
                          {request.fraud_risk_score !== undefined && (
                            <>
                              <span className="text-gray-600 ml-4">Fraud Risk: </span>
                              <span className="font-medium">{request.fraud_risk_score}%</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Verification Request Details</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <strong>Request ID:</strong> {request.id}
                              </div>
                              <div>
                                <strong>Status:</strong> {request.status}
                              </div>
                              <div>
                                <strong>Type:</strong> {request.request_type}
                              </div>
                              <div>
                                <strong>Created:</strong> {new Date(request.created_at).toLocaleString()}
                              </div>
                            </div>
                            {request.flags && request.flags.length > 0 && (
                              <div>
                                <strong>Flags:</strong>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {request.flags.map((flag, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {flag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>

                      {request.status === "pending" && (
                        <Select value={request.status} onValueChange={(value) => handleStatusUpdate(request.id, value)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
