"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import { PageContainer } from "@/components/page-container"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
  CircleDot,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Category {
  id: number
  name: string
}

interface User {
  id: number
  full_name: string
  email: string
  role: string
}

interface Request {
  id: number
  title: string
  description: string
  amount: number
  status: "WAITING" | "APPROVED" | "REJECTED" | "COMPLETED"
  rejection_reason?: string
  category: Category
  requester_id: number
  requester: User
  created_at: string
  approved_by?: User
  approved_at?: string
  rejected_by?: User
  rejected_at?: string
}

type SortKey = "id" | "title" | "category" | "amount" | "status" | "created_at"
type SortOrder = "asc" | "desc"

const getStatusBadge = (status: string) => {
  switch (status) {
    case "APPROVED":
      return (
        <Badge className="bg-success/20 text-success border-success/30">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Approved
        </Badge>
      )
    case "REJECTED":
      return (
        <Badge variant="destructive" className="bg-destructive/20 text-destructive border-destructive/30">
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>
      )
    case "COMPLETED":
      return (
        <Badge className="bg-primary/20 text-primary border-primary/30">
          <CircleDot className="mr-1 h-3 w-3" />
          Completed
        </Badge>
      )
    default:
      return (
        <Badge variant="secondary" className="bg-warning/20 text-warning border-warning/30">
          <Clock className="mr-1 h-3 w-3" />
          Waiting
        </Badge>
      )
  }
}

export default function ProcurementsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [requests, setRequests] = useState<Request[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  const [sortKey, setSortKey] = useState<SortKey>("created_at")
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (user && !user.role.includes("MANAGER") && !user.role.includes("PROCUREMENT")) {
      router.push("/dashboard")
    }
  }, [user, router])

  const fetchData = async () => {
    try {
      const [requestsData, categoriesData] = await Promise.all([
        api.get<Request[]>("/api/v1/requests"),
        api.get<Category[]>("/api/v1/categories"),
      ])
      setRequests(requestsData)
      setCategories(categoriesData)
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredAndSortedRequests = useMemo(() => {
    let filtered = requests

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = requests.filter((r) => r.title.toLowerCase().includes(query))
    }

    return [...filtered].sort((a, b) => {
      let comparison = 0
      switch (sortKey) {
        case "id":
          comparison = a.id - b.id
          break
        case "title":
          comparison = a.title.localeCompare(b.title)
          break
        case "category":
          comparison = a.category.name.localeCompare(b.category.name)
          break
        case "amount":
          comparison = a.amount - b.amount
          break
        case "status":
          comparison = a.status.localeCompare(b.status)
          break
        case "created_at":
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          break
      }
      return sortOrder === "asc" ? comparison : -comparison
    })
  }, [requests, sortKey, sortOrder, searchQuery])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortOrder("asc")
    }
  }

  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => {
    if (sortKey !== columnKey) {
      return <ArrowUpDown className="ml-1 h-4 w-4 text-muted-foreground/50" />
    }
    return sortOrder === "asc" ? <ArrowUp className="ml-1 h-4 w-4" /> : <ArrowDown className="ml-1 h-4 w-4" />
  }

  const handleOpenModal = (request?: Request) => {
    if (request) {
      setSelectedRequest(request)
      setFormData({
        category_id: request.category.id.toString(),
        amount: request.amount,
        title: request.title,
        description: request.description,
      })
    } else {
      setSelectedRequest(null)
      setFormData({ category_id: "", amount: 0, title: "", description: "" })
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      if (selectedRequest) {
        await api.put(`/api/v1/requests/${selectedRequest.id}`, {
          amount: formData.amount,
          title: formData.title,
          description: formData.description,
        })
      } else {
        await api.post("/api/v1/requests", {
          category_id: Number.parseInt(formData.category_id),
          amount: formData.amount,
          title: formData.title,
          description: formData.description,
        })
      }
      setModalOpen(false)
      fetchData()
    } catch {
      alert("Failed to save request")
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedRequest) return

    try {
      await api.delete(`/api/v1/requests/${selectedRequest.id}`)
      setDeleteDialogOpen(false)
      setSelectedRequest(null)
      fetchData()
    } catch {
      alert("Failed to delete request")
    }
  }

  const handleRowClick = (request: Request) => {
    router.push(`/dashboard/procurements/${request.id}`)
  }

  const [formData, setFormData] = useState({
    category_id: "",
    amount: 0,
    title: "",
    description: "",
  })

  const isManager = user?.role === "MANAGER"
  const isProcurement = user?.role === "PROCUREMENT"

  if (!isManager && !isProcurement) {
    return null
  }

  return (
    <PageContainer
      title="Procurement Requests"
      description={isManager ? "Review and approve expense requests" : "Submit and track your procurement requests"}
      actions={
        isProcurement ? (
          <Button onClick={() => handleOpenModal()}>
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Button>
        ) : undefined
      }
    >
      {/* Stats Cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Requests</p>
          <p className="text-2xl font-bold">{requests.length}</p>
        </div>
        <div className="rounded-lg border border-warning/30 bg-warning/10 p-4">
          <p className="text-sm text-warning">Waiting</p>
          <p className="text-2xl font-bold text-warning">{requests.filter((r) => r.status === "WAITING").length}</p>
        </div>
        <div className="rounded-lg border border-success/30 bg-success/10 p-4">
          <p className="text-sm text-success">Approved</p>
          <p className="text-2xl font-bold text-success">{requests.filter((r) => r.status === "APPROVED").length}</p>
        </div>
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">Rejected</p>
          <p className="text-2xl font-bold text-destructive">
            {requests.filter((r) => r.status === "REJECTED").length}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-secondary pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("id")}>
                <div className="flex items-center">
                  Request #
                  <SortIcon columnKey="id" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("title")}>
                <div className="flex items-center">
                  Title
                  <SortIcon columnKey="title" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("category")}>
                <div className="flex items-center">
                  Category
                  <SortIcon columnKey="category" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("amount")}>
                <div className="flex items-center">
                  Amount
                  <SortIcon columnKey="amount" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")}>
                <div className="flex items-center">
                  Status
                  <SortIcon columnKey="status" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("created_at")}>
                <div className="flex items-center">
                  Date
                  <SortIcon columnKey="created_at" />
                </div>
              </TableHead>
              {isProcurement && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={isProcurement ? 7 : 6} className="h-24 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : filteredAndSortedRequests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isProcurement ? 7 : 6} className="h-24 text-center text-muted-foreground">
                  {searchQuery ? "No requests matching your search" : "No procurement requests found"}
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedRequests.map((req) => (
                <TableRow key={req.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleRowClick(req)}>
                  <TableCell>
                    <span className="font-mono text-primary">REQ-{req.id.toString().padStart(4, "0")}</span>
                  </TableCell>
                  <TableCell>
                    <span className="max-w-xs truncate block" title={req.title}>
                      {req.title}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{req.category?.name || "Unknown"}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">${req.amount.toFixed(2)}</span>
                  </TableCell>
                  <TableCell>{getStatusBadge(req.status)}</TableCell>
                  <TableCell>
                    <span className="text-muted-foreground">{new Date(req.created_at).toLocaleDateString()}</span>
                  </TableCell>
                  {isProcurement && (
                    <TableCell>
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        {req.status === "WAITING" && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenModal(req)}
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedRequest(req)
                                setDeleteDialogOpen(true)
                              }}
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Modal (Procurement only) */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {selectedRequest ? "Edit Request" : "New Procurement Request"}
            </DialogTitle>
            <DialogDescription>
              {selectedRequest ? "Update your procurement request" : "Submit a new expense request for approval"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Brief title for the request"
                  required
                  className="bg-secondary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                  disabled={!!selectedRequest}
                >
                  <SelectTrigger className="bg-secondary">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      amount: Number.parseFloat(e.target.value) || 0,
                    })
                  }
                  required
                  className="bg-secondary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide detailed description of why this expense is needed..."
                  required
                  className="min-h-24 bg-secondary"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={formLoading}>
                {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {selectedRequest ? "Save Changes" : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Request</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this procurement request? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  )
}
