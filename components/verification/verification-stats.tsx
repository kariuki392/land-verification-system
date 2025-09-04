"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Shield, TrendingUp, AlertTriangle, CheckCircle, Loader2 } from "lucide-react"

interface VerificationStats {
  total_requests: number
  completed_requests: number
  pending_requests: number
  failed_requests: number
  average_confidence: number
  average_fraud_risk: number
  high_risk_count: number
  verified_count: number
}

export function VerificationStats() {
  const [stats, setStats] = useState<VerificationStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      // Simulate API call for stats
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock stats data
      setStats({
        total_requests: 24,
        completed_requests: 18,
        pending_requests: 4,
        failed_requests: 2,
        average_confidence: 87.3,
        average_fraud_risk: 23.7,
        high_risk_count: 3,
        verified_count: 15,
      })
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) return null

  const completionRate = (stats.completed_requests / stats.total_requests) * 100
  const verificationRate = (stats.verified_count / stats.completed_requests) * 100

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Total Requests</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 mb-2">{stats.total_requests}</div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-slate-600">{stats.completed_requests} completed</span>
          </div>
          <Progress value={completionRate} className="h-2 mt-2" />
          <CardDescription className="mt-2">{completionRate.toFixed(1)}% completion rate</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <CardTitle className="text-lg">AI Confidence</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600 mb-2">{stats.average_confidence.toFixed(1)}%</div>
          <Progress value={stats.average_confidence} className="h-2 mb-2" />
          <CardDescription>Average confidence across all verifications</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            <CardTitle className="text-lg">Fraud Risk</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-orange-600 mb-2">{stats.average_fraud_risk.toFixed(1)}%</div>
          <Progress value={stats.average_fraud_risk} className="h-2 mb-2" />
          <CardDescription>Average fraud risk score</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-lg">Verification Rate</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-purple-600 mb-2">{verificationRate.toFixed(1)}%</div>
          <div className="flex items-center gap-2 text-sm mb-2">
            <span className="text-slate-600">
              {stats.verified_count} of {stats.completed_requests} verified
            </span>
          </div>
          <Progress value={verificationRate} className="h-2" />
          <CardDescription className="mt-2">Properties successfully verified</CardDescription>
        </CardContent>
      </Card>
    </div>
  )
}
