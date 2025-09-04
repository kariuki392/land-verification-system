import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardLayout from "@/components/dashboard/dashboard-layout"
import TitleSearch from "@/components/dashboard/title-search"
import RecentRequests from "@/components/dashboard/recent-requests"
import StatsCards from "@/components/dashboard/stats-cards"
import QuickActions from "@/components/dashboard/quick-actions"

export default async function DashboardPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("user_profiles").select("*").eq("id", user.id).single()

  // Get user's recent verification requests
  const { data: recentRequests } = await supabase
    .from("verification_requests")
    .select(`
      *,
      land_titles (
        title_number,
        property_address,
        owner_name
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Get stats for the user
  const { count: totalRequests } = await supabase
    .from("verification_requests")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  const { count: verifiedRequests } = await supabase
    .from("verification_requests")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("verification_status", "verified")

  const { count: pendingRequests } = await supabase
    .from("verification_requests")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("verification_status", "pending")

  return (
    <DashboardLayout user={user} profile={profile}>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">Welcome back, {profile?.full_name || user.email}</h1>
          <p className="text-blue-100">
            {profile?.role === "buyer" && "Search and verify property titles with confidence"}
            {profile?.role === "lawyer" && "Manage client title verifications and legal documentation"}
            {profile?.role === "bank_officer" && "Process loan applications with verified title information"}
          </p>
        </div>

        {/* Stats Cards */}
        <StatsCards
          totalRequests={totalRequests || 0}
          verifiedRequests={verifiedRequests || 0}
          pendingRequests={pendingRequests || 0}
        />

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Search and Quick Actions */}
          <div className="lg:col-span-2 space-y-8">
            <TitleSearch />
            <QuickActions userRole={profile?.role || "buyer"} />
          </div>

          {/* Right Column - Recent Requests */}
          <div>
            <RecentRequests requests={recentRequests || []} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
