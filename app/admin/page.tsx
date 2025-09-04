import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { AdminStats } from "@/components/admin/admin-stats"
import { RecentActivity } from "@/components/admin/recent-activity"
import { SystemHealth } from "@/components/admin/system-health"

export default async function AdminPage() {
  const supabase = createClient()

  // Check authentication and admin role
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).single()

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600 mt-2">
          Comprehensive system management and oversight for the land title verification platform
        </p>
      </div>

      {/* System Health */}
      <SystemHealth />

      {/* Statistics Overview */}
      <AdminStats />

      {/* Main Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <AdminDashboard />
        <RecentActivity />
      </div>
    </div>
  )
}
