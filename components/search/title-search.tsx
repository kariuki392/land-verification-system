"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

export function TitleSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [county, setCounty] = useState(searchParams.get("county") || "All Counties")
  const [state, setState] = useState(searchParams.get("state") || "All States")
  const [status, setStatus] = useState(searchParams.get("status") || "All Status")
  const [propertyType, setPropertyType] = useState(searchParams.get("propertyType") || "All Types")

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (search) params.append("search", search)
    if (county !== "All Counties") params.append("county", county)
    if (state !== "All States") params.append("state", state)
    if (status !== "All Status") params.append("status", status)
    if (propertyType !== "All Types") params.append("propertyType", propertyType)

    router.push(`/dashboard/search?${params.toString()}`)
  }

  const clearFilters = () => {
    setSearch("")
    setCounty("All Counties")
    setState("All States")
    setStatus("All Status")
    setPropertyType("All Types")
    router.push("/dashboard/search")
  }

  return (
    <div className="space-y-6">
      {/* Main Search */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by title number, address, or owner name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="text-base"
          />
        </div>
        <Button onClick={handleSearch} className="px-6">
          <Search className="h-4 w-4 mr-2" />
          Search
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Select value={county} onValueChange={setCounty}>
          <SelectTrigger>
            <SelectValue placeholder="County" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All Counties">All Counties</SelectItem>
            <SelectItem value="Sangamon">Sangamon</SelectItem>
            <SelectItem value="Cook">Cook</SelectItem>
            <SelectItem value="DuPage">DuPage</SelectItem>
            <SelectItem value="Lake">Lake</SelectItem>
            <SelectItem value="Will">Will</SelectItem>
          </SelectContent>
        </Select>

        <Select value={state} onValueChange={setState}>
          <SelectTrigger>
            <SelectValue placeholder="State" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All States">All States</SelectItem>
            <SelectItem value="Illinois">Illinois</SelectItem>
            <SelectItem value="Indiana">Indiana</SelectItem>
            <SelectItem value="Wisconsin">Wisconsin</SelectItem>
            <SelectItem value="Iowa">Iowa</SelectItem>
            <SelectItem value="Missouri">Missouri</SelectItem>
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All Status">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="disputed">Disputed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Select value={propertyType} onValueChange={setPropertyType}>
          <SelectTrigger>
            <SelectValue placeholder="Property Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All Types">All Types</SelectItem>
            <SelectItem value="residential">Residential</SelectItem>
            <SelectItem value="commercial">Commercial</SelectItem>
            <SelectItem value="industrial">Industrial</SelectItem>
            <SelectItem value="agricultural">Agricultural</SelectItem>
            <SelectItem value="vacant_land">Vacant Land</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
          <Filter className="h-4 w-4 mr-2" />
          Clear
        </Button>
      </div>
    </div>
  )
}
