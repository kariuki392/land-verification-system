"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Users, FileText, Shield, AlertTriangle, Loader2 } from "lucide-react"

interface AdminStats {
  total_users: number
  new_users_this_month: number
  total_titles: number
  new_titles_this_month: number
  total_verifications: number
  pending_verifications: number
  high_risk_verifications: number
  system_uptime: number
  avg_processing_time: number
  user_growth_rate: number
}

export function AdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setStats({
        total_users: 1247,
        new_users_this_month: 143,
        total_titles: 15432,
        new_titles_this_month: 234,
        total_verifications: 2847,
        pending_verifications: 47,
        high_risk_verifications: 12,
        system_uptime: 99.8,
        avg_processing_time: 2.3,
        user_growth_rate: 12.4,
      })
    } catch (error) {
      console.error("Failed to fetch admin stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Total Users</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 mb-2">{stats.total_users.toLocaleString()}</div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-green-600">+{stats.user_growth_rate}%</span>
            <span className="text-slate-600">this month</span>
          </div>
          <CardDescription className="mt-2">{stats.new_users_this_month} new users this month</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-green-600" />
            <CardTitle className="text-lg">Land Titles</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 mb-2">{stats.total_titles.toLocaleString()}</div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-green-600">+{stats.new_titles_this_month}</span>
            <span className="text-slate-600">this month</span>
          </div>
          <CardDescription className="mt-2">Properties in database</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-lg">Verifications</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 mb-2">{stats.total_verifications.toLocaleString()}</div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-yellow-600">{stats.pending_verifications} pending</span>
          </div>
          <Progress value={(stats.pending_verifications / stats.total_verifications) * 100} className="h-2 mt-2" />
          <CardDescription className="mt-2">AI verification requests</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <CardTitle className="text-lg">High Risk</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600 mb-2">{stats.high_risk_verifications}</div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-600">Requires manual review</span>
          </div>
          <CardDescription className="mt-2">Fraud risk alerts</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">System Uptime</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600 mb-2">{stats.system_uptime}%</div>
          <Progress value={stats.system_uptime} className="h-2 mb-2" />
          <CardDescription>Last 30 days</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Avg Processing</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-600 mb-2">{stats.avg_processing_time}s</div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingDown className="h-4 w-4 text-green-600" />
            <span className="text-green-600">-0.3s</span>
            <span className="text-slate-600">improved</span>
          </div>
          <CardDescription className="mt-2">AI verification time</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Success Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600 mb-2">96.8%</div>
          <Progress value={96.8} className="h-2 mb-2" />
          <CardDescription>Verification completion rate</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">API Health</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600 mb-2">Healthy</div>
          <div className="flex items-center gap-2 text-sm">
            <div className="h-2 w-2 bg-green-600 rounded-full"></div>
            <span className="text-slate-600">All services operational</span>
          </div>
          <CardDescription className="mt-2">System status</CardDescription>
        </CardContent>
      </Card>
    </div>
  )
}
