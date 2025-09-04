"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Search, Edit, Ban, CheckCircle, AlertTriangle, Mail, Calendar } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface UserInterface {
  id: string
  email: string
  full_name: string
  role: string
  status: string
  created_at: string
  last_sign_in_at: string | null
  verification_requests_count: number
}

export function UserManagement() {
  const [users, setUsers] = useState<UserInterface[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedUser, setSelectedUser] = useState<UserInterface | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock user data
      const mockUsers: UserInterface[] = [
        {
          id: "1",
          email: "john.smith@example.com",
          full_name: "John Smith",
          role: "buyer",
          status: "active",
          created_at: "2024-01-15T10:00:00Z",
          last_sign_in_at: "2024-03-10T14:30:00Z",
          verification_requests_count: 5,
        },
        {
          id: "2",
          email: "sarah.johnson@lawfirm.com",
          full_name: "Sarah Johnson",
          role: "lawyer",
          status: "active",
          created_at: "2024-02-01T09:15:00Z",
          last_sign_in_at: "2024-03-12T11:20:00Z",
          verification_requests_count: 23,
        },
        {
          id: "3",
          email: "mike.davis@bank.com",
          full_name: "Mike Davis",
          role: "bank_officer",
          status: "active",
          created_at: "2024-01-20T16:45:00Z",
          last_sign_in_at: "2024-03-11T09:10:00Z",
          verification_requests_count: 18,
        },
        {
          id: "4",
          email: "admin@system.com",
          full_name: "System Administrator",
          role: "admin",
          status: "active",
          created_at: "2023-12-01T08:00:00Z",
          last_sign_in_at: "2024-03-12T15:45:00Z",
          verification_requests_count: 0,
        },
        {
          id: "5",
          email: "suspended.user@example.com",
          full_name: "Suspended User",
          role: "buyer",
          status: "suspended",
          created_at: "2024-02-15T12:30:00Z",
          last_sign_in_at: "2024-02-28T10:15:00Z",
          verification_requests_count: 2,
        },
      ]

      setUsers(mockUsers)
    } catch (error) {
      console.error("Failed to fetch users:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    return matchesSearch && matchesRole && matchesStatus
  })

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800"
      case "lawyer":
        return "bg-blue-100 text-blue-800"
      case "bank_officer":
        return "bg-green-100 text-green-800"
      case "buyer":
        return "bg-slate-100 text-slate-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "suspended":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4" />
      case "suspended":
        return <Ban className="h-4 w-4" />
      case "pending":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Mail className="h-4 w-4" />
    }
  }

  const formatRole = (role: string) => {
    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-slate-500 mr-2" />
        <span className="text-slate-600">Loading users...</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="lawyer">Lawyer</SelectItem>
            <SelectItem value="bank_officer">Bank Officer</SelectItem>
            <SelectItem value="buyer">Buyer</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Requests</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-slate-200 rounded-full flex items-center justify-center">
                      <Mail className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{user.full_name}</div>
                      <div className="text-sm text-slate-500 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getRoleColor(user.role)}>{formatRole(user.role)}</Badge>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(user.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(user.status)}
                      <span className="capitalize">{user.status}</span>
                    </div>
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="font-medium">{user.verification_requests_count}</span>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {user.last_sign_in_at ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {formatDistanceToNow(new Date(user.last_sign_in_at), { addSuffix: true })}
                      </div>
                    ) : (
                      <span className="text-slate-400">Never</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setSelectedUser(user)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>Modify user role, status, and permissions</DialogDescription>
                      </DialogHeader>
                      {selectedUser && (
                        <div className="space-y-4">
                          <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                              User management functionality would be implemented here with proper form validation and
                              API integration.
                            </AlertDescription>
                          </Alert>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          <Mail className="h-12 w-12 mx-auto mb-4 text-slate-300" />
          <p>No users found matching your criteria</p>
        </div>
      )}
    </div>
  )
}
