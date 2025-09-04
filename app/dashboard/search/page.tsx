import { Suspense } from "react"
import { TitleSearch } from "@/components/search/title-search"
import { SearchResults } from "@/components/search/search-results"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, Shield, Database, TrendingUp } from "lucide-react"

export default function SearchPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Land Title Search & Verification</h1>
        <p className="text-slate-600 mt-2">
          Search our comprehensive database of land titles and request AI-powered verification
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Search className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Smart Search</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Search by title number, address, or owner name with intelligent matching</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Comprehensive Data</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Access detailed property information, ownership history, and legal descriptions
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">AI Verification</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Request automated verification with fraud detection and risk assessment</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Risk Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Get detailed fraud risk scores and recommendations for each property</CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle>Search Land Titles</CardTitle>
          <CardDescription>
            Enter a title number, property address, or owner name to search our database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TitleSearch />
        </CardContent>
      </Card>

      {/* Results Section */}
      <Suspense fallback={<div className="text-center py-8">Loading search results...</div>}>
        <SearchResults />
      </Suspense>
    </div>
  )
}
