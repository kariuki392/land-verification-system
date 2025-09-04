"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatDistanceToNow } from "date-fns"
import { User, FileText, Shield, AlertTriangle, CheckCircle } from "lucide-react"

interface Activity {
  id: string
  type: string
  user: string
  action: string
  target: string
  timestamp: string
  status: string
}

export function RecentActivity() {
  const activities: Activity[] = [
    {
      id: "1",
      type: "verification",
      user: "Sarah Johnson",
      action: "completed verification for",
      target: "TN-2024-001234",
      timestamp: "2024-03-12T14:30:00Z",
      status: "success",
    },
    {
      id: "2",
      type: "user",
      user: "System",
      action: "created new user account",
      target: "mike.davis@bank.com",
      timestamp: "2024-03-12T13:15:00Z",
      status: "info",
    },
    {
      id: "3",
      type: "title",
      user: "Admin",
      action: "added new land title",
      target: "TN-2024-001237",
      timestamp: "2024-03-12T12:45:00Z",
      status: "success",
    },
    {
      id: "4",
      type: "verification",
      user: "John Smith",
      action: "flagged high-risk verification",
      target: "TN-2023-005678",
      timestamp: "2024-03-12T11:20:00Z",
      status: "warning",
    },
    {
      id: "5",
      type: "user",
      user: "Admin",
      action: "suspended user account",
      target: "suspicious.user@example.com",
      timestamp: "2024-03-12T10:30:00Z",
      status: "error",
    },
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "verification":
        return <Shield className="h-4 w-4" />
      case "user":
        return <User className="h-4 w-4" />
      case "title":
        return <FileText className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800"
      case "warning":
        return "bg-yellow-100 text-yellow-800"
      case "error":
        return "bg-red-100 text-red-800"
      case "info":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-3 w-3" />
      case "warning":
        return <AlertTriangle className="h-3 w-3" />
      case "error":
        return <AlertTriangle className="h-3 w-3" />
      default:
        return null
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest system activities and user actions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-slate-50">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{getActivityIcon(activity.type)}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-slate-900">{activity.user}</span>
                  <Badge className={getStatusColor(activity.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(activity.status)}
                      <span className="capitalize">{activity.status}</span>
                    </div>
                  </Badge>
                </div>

                <p className="text-sm text-slate-600">
                  {activity.action} <span className="font-medium">{activity.target}</span>
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
