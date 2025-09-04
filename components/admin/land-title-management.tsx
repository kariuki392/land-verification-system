"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Plus, Edit, Trash2, MapPin, DollarSign } from "lucide-react"

interface LandTitle {
  id: string
  title_number: string
  property_address: string
  current_owner: string
  previous_owner?: string
  property_type: string
  assessed_value: number
  deed_date: string
  recording_date: string
  recording_number: string
  notary_name: string
  county: string
  state: string
  status: string
  liens?: string
  encumbrances?: string
  tax_status: string
  created_at: string
}

export function LandTitleManagement() {
  const [titles, setTitles] = useState<LandTitle[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTitle, setSelectedTitle] = useState<LandTitle | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    fetchTitles()
  }, [])

  const fetchTitles = async () => {
    try {
      const response = await fetch("/api/admin/land-titles")
      if (response.ok) {
        const data = await response.json()
        setTitles(data.titles || [])
      }
    } catch (error) {
      console.error("Failed to fetch titles:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTitle = async (titleId: string) => {
    if (!confirm("Are you sure you want to delete this land title?")) return

    try {
      const response = await fetch(`/api/admin/land-titles/${titleId}`, {
        method: "DELETE",
      })
      if (response.ok) {
        setTitles(titles.filter((title) => title.id !== titleId))
      }
    } catch (error) {
      console.error("Failed to delete title:", error)
    }
  }

  const filteredTitles = titles.filter(
    (title) =>
      title.title_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      title.property_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      title.current_owner.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "disputed":
        return "bg-red-100 text-red-800"
      case "inactive":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Land Title Management</h2>
          <p className="text-gray-600">Manage and monitor all land titles in the system</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add New Title
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Land Title</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div>
                <Label htmlFor="title_number">Title Number</Label>
                <Input id="title_number" placeholder="Enter title number" />
              </div>
              <div>
                <Label htmlFor="property_type">Property Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residential</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="industrial">Industrial</SelectItem>
                    <SelectItem value="agricultural">Agricultural</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label htmlFor="property_address">Property Address</Label>
                <Input id="property_address" placeholder="Enter full address" />
              </div>
              <div>
                <Label htmlFor="current_owner">Current Owner</Label>
                <Input id="current_owner" placeholder="Enter owner name" />
              </div>
              <div>
                <Label htmlFor="assessed_value">Assessed Value</Label>
                <Input id="assessed_value" type="number" placeholder="Enter value" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline">Cancel</Button>
              <Button>Add Title</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by title number, address, or owner..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Titles List */}
      <Card>
        <CardHeader>
          <CardTitle>Land Titles ({filteredTitles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredTitles.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No land titles found matching your search.</div>
            ) : (
              filteredTitles.map((title) => (
                <div key={title.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{title.title_number}</h3>
                        <Badge className={getStatusBadgeColor(title.status)}>{title.status.toUpperCase()}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span>{title.property_address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span>${title.assessed_value.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Owner: </span>
                          <span className="font-medium">{title.current_owner}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Type: </span>
                          <span className="capitalize">{title.property_type}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedTitle(title)
                          setIsEditDialogOpen(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteTitle(title.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
