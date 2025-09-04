"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, MapPin, User, Calendar, Shield, AlertTriangle, CheckCircle } from "lucide-react"
import { VerificationRequestDialog } from "./verification-request-dialog"

interface LandTitle {
  id: string
  title_number: string
  property_address: string
  current_owner: string
  property_type: string
  lot_size: number
  lot_size_unit: string
  assessed_value: number
  county: string
  state: string
  status: string
  deed_date: string
  created_at: string
}

interface SearchResponse {
  titles: LandTitle[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export function SearchResults() {
  const searchParams = useSearchParams()
  const [results, setResults] = useState<SearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTitle, setSelectedTitle] = useState<LandTitle | null>(null)

  useEffect(() => {
    const hasSearchParams = searchParams.toString().length > 0
    if (hasSearchParams) {
      fetchResults()
    }
  }, [searchParams])

  const fetchResults = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/land-titles?${searchParams.toString()}`)
      if (!response.ok) {
        throw new Error("Failed to fetch search results")
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "disputed":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "inactive":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4" />
      case "disputed":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-slate-500 mr-2" />
          <span className="text-slate-600">Searching land titles...</span>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!results) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Shield className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Enter search criteria above to find land titles</p>
        </CardContent>
      </Card>
    )
  }

  if (results.titles.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-slate-600">No land titles found matching your search criteria</p>
          <p className="text-sm text-slate-500 mt-2">Try adjusting your search terms or filters</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <p className="text-slate-600">
          Found {results.pagination.total} land titles
          {results.pagination.totalPages > 1 && (
            <span className="ml-2">
              (Page {results.pagination.page} of {results.pagination.totalPages})
            </span>
          )}
        </p>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {results.titles.map((title) => (
          <Card key={title.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{title.title_number}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {title.property_address}
                  </CardDescription>
                </div>
                <Badge className={getStatusColor(title.status)}>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(title.status)}
                    <span className="capitalize">{title.status}</span>
                  </div>
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <User className="h-4 w-4" />
                  <span>Owner: {title.current_owner}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="h-4 w-4" />
                  <span>Deed: {formatDate(title.deed_date)}</span>
                </div>
                <div className="text-sm text-slate-600">
                  <span className="font-medium">Value: {formatCurrency(title.assessed_value)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-500">
                  {title.lot_size} {title.lot_size_unit} • {title.property_type} • {title.county}, {title.state}
                </div>
                <Button onClick={() => setSelectedTitle(title)} className="bg-blue-600 hover:bg-blue-700">
                  <Shield className="h-4 w-4 mr-2" />
                  Request Verification
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Verification Request Dialog */}
      {selectedTitle && (
        <VerificationRequestDialog
          title={selectedTitle}
          open={!!selectedTitle}
          onOpenChange={(open) => !open && setSelectedTitle(null)}
        />
      )}
    </div>
  )
}
