"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Link, FileText, Clock, Shield, TrendingUp, CheckCircle, Loader2 } from "lucide-react"

interface BlockchainStats {
  totalBlocks: number
  totalTransactions: number
  averageBlockTime: number
  lastBlockTime: string
}

export function BlockchainStats() {
  const [stats, setStats] = useState<BlockchainStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/blockchain/history?limit=1")
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error("Failed to fetch blockchain stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

  const networkHealth = 98.7 // Simulated network health percentage
  const securityLevel = "High" // Simulated security level

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Link className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Total Blocks</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 mb-2">{stats.totalBlocks.toLocaleString()}</div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-green-600">+{Math.floor(Math.random() * 10) + 1}</span>
            <span className="text-slate-600">today</span>
          </div>
          <CardDescription className="mt-2">Immutable verification records</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-green-600" />
            <CardTitle className="text-lg">Transactions</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 mb-2">{stats.totalTransactions.toLocaleString()}</div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-slate-600">100% confirmed</span>
          </div>
          <CardDescription className="mt-2">Blockchain transactions processed</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-lg">Block Time</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-purple-600 mb-2">{stats.averageBlockTime}s</div>
          <Progress value={Math.max(0, 100 - (stats.averageBlockTime / 30) * 100)} className="h-2 mb-2" />
          <CardDescription>Average time between blocks</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-orange-600" />
            <CardTitle className="text-lg">Network Health</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          \
