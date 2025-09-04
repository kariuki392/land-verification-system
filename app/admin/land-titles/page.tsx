import { LandTitleManagement } from "@/components/admin/land-title-management"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Plus, AlertTriangle, CheckCircle } from "lucide-react"

export default function AdminLandTitlesPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Land Title Management</h1>
        <p className="text-slate-600 mt-2">Manage the land title database, add new properties, and resolve disputes</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Total Titles</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">15,432</div>
            <CardDescription>In database</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Added This Month</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">234</div>
            <CardDescription>New properties</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">Active</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">14,987</div>
            <CardDescription>97.1% of total</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Disputed</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">23</div>
            <CardDescription>Requires resolution</CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Land Title Management Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Land Title Database</CardTitle>
          <CardDescription>Manage property records, ownership information, and resolve disputes</CardDescription>
        </CardHeader>
        <CardContent>
          <LandTitleManagement />
        </CardContent>
      </Card>
    </div>
  )
}
