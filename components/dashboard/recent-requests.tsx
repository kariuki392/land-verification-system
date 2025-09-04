import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { FileText, Clock, CheckCircle, AlertTriangle, XCircle } from "lucide-react"

interface Request {
  id: string
  verification_status: string
  fraud_risk_score: number | null
  created_at: string
  land_titles: {
    title_number: string
    property_address: string
    owner_name: string
  } | null
}

interface RecentRequestsProps {
  requests: Request[]
}

export default function RecentRequests({ requests }: RecentRequestsProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "requires_review":
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <FileText className="h-4 w-4 text-slate-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "requires_review":
        return "bg-red-100 text-red-800"
      case "failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const getRiskColor = (score: number | null) => {
    if (!score) return "bg-slate-100 text-slate-800"
    if (score <= 30) return "bg-green-100 text-green-800"
    if (score <= 70) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  const getRiskLabel = (score: number | null) => {
    if (!score) return "Not Assessed"
    if (score <= 30) return "Low Risk"
    if (score <= 70) return "Medium Risk"
    return "High Risk"
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Requests</CardTitle>
        <Link href="/dashboard/requests">
          <Button variant="outline" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No verification requests yet.</p>
            <Link href="/dashboard/upload">
              <Button className="mt-4 bg-blue-600 hover:bg-blue-700">Upload Your First Document</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(request.verification_status)}
                    <span className="font-medium text-slate-900">
                      {request.land_titles?.title_number || "Document Upload"}
                    </span>
                  </div>
                  <Badge className={getStatusColor(request.verification_status)}>
                    {request.verification_status.replace("_", " ")}
                  </Badge>
                </div>

                {request.land_titles && (
                  <div className="space-y-1 text-sm text-slate-600 mb-3">
                    <p>{request.land_titles.property_address}</p>
                    <p>Owner: {request.land_titles.owner_name}</p>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <span className="text-slate-500">{new Date(request.created_at).toLocaleDateString()}</span>
                    {request.fraud_risk_score !== null && (
                      <Badge className={getRiskColor(request.fraud_risk_score)}>
                        {getRiskLabel(request.fraud_risk_score)} ({request.fraud_risk_score}%)
                      </Badge>
                    )}
                  </div>
                  <Link href={`/dashboard/requests/${request.id}`}>
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
