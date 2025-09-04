"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, MapPin, Calendar, DollarSign } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface SearchResult {
  id: string
  title_number: string
  property_address: string
  owner_name: string
  property_type: string
  area_size: number
  area_unit: string
  registration_date: string
  current_value: number
  status: string
}

export default function TitleSearch() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    const supabase = createClient()

    try {
      const { data, error } = await supabase
        .from("land_titles")
        .select("*")
        .or(
          `title_number.ilike.%${searchQuery}%,property_address.ilike.%${searchQuery}%,owner_name.ilike.%${searchQuery}%`,
        )
        .eq("status", "active")
        .limit(10)

      if (error) throw error
      setSearchResults(data || [])
    } catch (error) {
      console.error("Search error:", error)
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Search className="h-5 w-5 text-blue-600" />
          <span>Search Land Titles</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSearch} className="flex space-x-2">
          <Input
            placeholder="Search by title number, address, or owner name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" disabled={isSearching} className="bg-blue-600 hover:bg-blue-700">
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </form>

        {searchResults.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium text-slate-900">Search Results</h3>
            <div className="space-y-3">
              {searchResults.map((result) => (
                <div
                  key={result.id}
                  className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-slate-900">Title #{result.title_number}</h4>
                        <Badge
                          variant={result.status === "active" ? "default" : "secondary"}
                          className="bg-green-100 text-green-800"
                        >
                          {result.status}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-slate-600">
                        <MapPin className="h-4 w-4" />
                        <span>{result.property_address}</span>
                      </div>
                      <div className="text-sm text-slate-600">
                        <span className="font-medium">Owner:</span> {result.owner_name}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-slate-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(result.registration_date).toLocaleDateString()}</span>
                        </div>
                        {result.current_value && (
                          <div className="flex items-center space-x-1">
                            <DollarSign className="h-4 w-4" />
                            <span>${result.current_value.toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                      Verify Title
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {searchQuery && searchResults.length === 0 && !isSearching && (
          <div className="text-center py-8 text-slate-500">
            <Search className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No titles found matching your search.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
