import { Suspense } from "react"
import { VerificationRequestsList } from "@/components/verification/verification-requests-list"
import { VerificationStats } from "@/components/verification/verification-stats"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react"

export default function VerificationRequestsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Verification Requests</h1>
        <p className="text-slate-600 mt-2">
          Track your AI-powered verification requests and view detailed analysis results
        </p>
      </div>

      {/* Stats Overview */}
      <Suspense fallback={<div className="text-center py-8">Loading statistics...</div>}>
        <VerificationStats />
      </Suspense>

      {/* AI Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">AI Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Advanced machine learning algorithms analyze document authenticity</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Risk Scoring</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Comprehensive fraud risk assessment with confidence levels</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Pattern Detection</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Identifies suspicious patterns and anomalies in property data</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">Instant Results</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Get verification results in minutes with detailed recommendations</CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Verification Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Verification Requests</CardTitle>
          <CardDescription>View status and results of your AI verification requests</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="text-center py-8">Loading verification requests...</div>}>
            <VerificationRequestsList />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  )
}
