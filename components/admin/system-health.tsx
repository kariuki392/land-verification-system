"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertTriangle, XCircle, Clock } from "lucide-react"

interface SystemService {
  name: string
  status: "healthy" | "warning" | "error" | "maintenance"
  uptime: string
  lastCheck: string
  description: string
}

export function SystemHealth() {
  const services: SystemService[] = [
    {
      name: "API Gateway",
      status: "healthy",
      uptime: "99.9%",
      lastCheck: "2 minutes ago",
      description: "All endpoints responding normally",
    },
    {
      name: "Database",
      status: "healthy",
      uptime: "99.8%",
      lastCheck: "1 minute ago",
      description: "Connection pool optimal",
    },
    {
      name: "AI Verification Engine",
      status: "healthy",
      uptime: "99.7%",
      lastCheck: "30 seconds ago",
      description: "Processing requests efficiently",
    },
    {
      name: "File Storage",
      status: "warning",
      uptime: "98.5%",
      lastCheck: "5 minutes ago",
      description: "Slightly elevated response times",
    },
    {
      name: "Authentication Service",
      status: "healthy",
      uptime: "99.9%",
      lastCheck: "1 minute ago",
      description: "All login methods operational",
    },
    {
      name: "Notification System",
      status: "maintenance",
      uptime: "95.2%",
      lastCheck: "10 minutes ago",
      description: "Scheduled maintenance in progress",
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "healthy":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "maintenance":
        return <Clock className="h-4 w-4 text-blue-600" />
      default:
        return <CheckCircle className="h-4 w-4 text-slate-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "bg-green-100 text-green-800"
      case "warning":
        return "bg-yellow-100 text-yellow-800"
      case "error":
        return "bg-red-100 text-red-800"
      case "maintenance":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const overallHealth = services.filter((s) => s.status === "healthy").length / services.length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Real-time status of all system components</CardDescription>
          </div>
          <Badge className={overallHealth > 0.8 ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
            <div className="flex items-center gap-1">
              {overallHealth > 0.8 ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
              <span>{Math.round(overallHealth * 100)}% Healthy</span>
            </div>
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <div key={service.name} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-slate-900">{service.name}</h3>
                <Badge className={getStatusColor(service.status)}>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(service.status)}
                    <span className="capitalize">{service.status}</span>
                  </div>
                </Badge>
              </div>

              <div className="space-y-1 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Uptime:</span>
                  <span className="font-medium">{service.uptime}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Check:</span>
                  <span>{service.lastCheck}</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-2">{service.description}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
