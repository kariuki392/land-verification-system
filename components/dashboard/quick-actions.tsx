import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Upload, Search, FileText, Users, BarChart3, Shield } from "lucide-react"

interface QuickActionsProps {
  userRole: string
}

export default function QuickActions({ userRole }: QuickActionsProps) {
  const getActionsForRole = () => {
    const commonActions = [
      {
        title: "Upload Document",
        description: "Upload a title document for AI verification",
        icon: Upload,
        href: "/dashboard/upload",
        color: "bg-blue-600 hover:bg-blue-700",
      },
      {
        title: "Search Titles",
        description: "Search our comprehensive title database",
        icon: Search,
        href: "/dashboard/search",
        color: "bg-green-600 hover:bg-green-700",
      },
      {
        title: "View Requests",
        description: "Check status of your verification requests",
        icon: FileText,
        href: "/dashboard/requests",
        color: "bg-purple-600 hover:bg-purple-700",
      },
    ]

    if (userRole === "lawyer") {
      return [
        ...commonActions,
        {
          title: "Client Management",
          description: "Manage client verification requests",
          icon: Users,
          href: "/dashboard/clients",
          color: "bg-orange-600 hover:bg-orange-700",
        },
      ]
    }

    if (userRole === "bank_officer") {
      return [
        ...commonActions,
        {
          title: "Loan Applications",
          description: "Review title verifications for loans",
          icon: BarChart3,
          href: "/dashboard/loans",
          color: "bg-indigo-600 hover:bg-indigo-700",
        },
      ]
    }

    if (userRole === "admin") {
      return [
        ...commonActions,
        {
          title: "Admin Panel",
          description: "Manage system and user accounts",
          icon: Shield,
          href: "/admin",
          color: "bg-red-600 hover:bg-red-700",
        },
      ]
    }

    return commonActions
  }

  const actions = getActionsForRole()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actions.map((action) => (
            <Link key={action.title} href={action.href}>
              <div className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors cursor-pointer">
                <div className="flex items-start space-x-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900 mb-1">{action.title}</h3>
                    <p className="text-sm text-slate-600">{action.description}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
