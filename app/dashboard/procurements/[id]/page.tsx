"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import { PageContainer } from "@/components/page-container"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import {
  ArrowLeft,
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
  CircleDot,
  User,
  Calendar,
  DollarSign,
  Tag,
  FileText,
  Check,
  X,
} from "lucide-react"

interface Category {
  id: number
  name: string
}

interface UserInfo {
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
  requester: UserInfo
  created_at: string
  approved_by?: UserInfo
  approved_at?: string
  rejected_by?: UserInfo
  rejected_at?: string
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "APPROVED":
      return (
        <Badge className="bg-success/20 text-success border-success/30 text-sm px-3 py-1">
          <CheckCircle2 className="mr-1 h-4 w-4" />
          Approved
        </Badge>
      )
    case "REJECTED":
      return (
        <Badge
          variant="destructive"
          className="bg-destructive/20 text-destructive border-destructive/30 text-sm px-3 py-1"
        >
          <XCircle className="mr-1 h-4 w-4" />
          Rejected
        </Badge>
      )
    case "COMPLETED":
      return (
        <Badge className="bg-primary/20 text-primary border-primary/30 text-sm px-3 py-1">
          <CircleDot className="mr-1 h-4 w-4" />
          Completed
        </Badge>
      )
    default:
      return (
        <Badge variant="secondary" className="bg-warning/20 text-warning border-warning/30 text-sm px-3 py-1">
          <Clock className="mr-1 h-4 w-4" />
          Waiting
        </Badge>
      )
  }
}

export default function ProcurementDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [request, setRequest] = useState<Request | null>(null)
  const [loading, setLoading] = useState(true)
  const [approveDialogOpen, setApproveDialogOpen] = useState(false)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")

  const isManager = user?.role === "MANAGER"
  const isProcurement = user?.role === "PROCUREMENT"

  useEffect(() => {
    if (user && !isManager && !isProcurement) {
      router.push("/dashboard")
    }
  }, [user, router, isManager, isProcurement])

  useEffect(() => {
    const fetchRequestAndManager = async () => {
      try {
        const requestData = await api.get<Request>(`/api/v1/requests/${params.id}`)
        
        const rawData = requestData as any;
        const managerId = rawData.manager_id;

        if (managerId) {
          try {
            const managerData = await api.get<UserInfo>(`/api/v1/auth/users/${managerId}`)
            
            if (requestData.status === 'APPROVED') {
                requestData.approved_by = managerData;
            } else if (requestData.status === 'REJECTED') {
                requestData.rejected_by = managerData;
            }
          } catch (err) {
            console.warn("Could not fetch manager details", err);
            const fallbackUser = { id: managerId, full_name: "Unknown Manager", email: "", role: "MANAGER" };
            if (requestData.status === 'APPROVED') requestData.approved_by = fallbackUser;
            if (requestData.status === 'REJECTED') requestData.rejected_by = fallbackUser;
          }
        }

        setRequest(requestData)
      } catch (error) {
        console.error("Failed to fetch request:", error)
        router.push("/dashboard/procurements")
      } finally {
        setLoading(false)
      }
    }

    fetchRequestAndManager()
  }, [params.id, router])

  const handleApprove = async () => {
    if (!request) return
    setFormLoading(true)

    try {
      await api.patch(`/api/v1/requests/${request.id}/approve`, {
        manager_id: user?.user_id,
      })
      const updatedRequest = await api.get<Request>(`/api/v1/requests/${request.id}`)
      setRequest(updatedRequest)
      setApproveDialogOpen(false)
    } catch {
      alert("Failed to approve request")
    } finally {
      setFormLoading(false)
    }
  }

  const handleReject = async () => {
    if (!request || !rejectionReason.trim()) {
      alert("Please provide a rejection reason")
      return
    }
    setFormLoading(true)

    try {
      await api.patch(`/api/v1/requests/${request.id}/reject`, {
        manager_id: user?.user_id,
        reason: rejectionReason,
      })
      // Refresh data
      const updatedRequest = await api.get<Request>(`/api/v1/requests/${request.id}`)
      setRequest(updatedRequest)
      setRejectDialogOpen(false)
      setRejectionReason("")
    } catch {
      alert("Failed to reject request")
    } finally {
      setFormLoading(false)
    }
  }

  if (loading) {
    return (
      <PageContainer title="Loading..." description="">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </PageContainer>
    )
  }

  if (!request) {
    return null
  }

  return (
    <PageContainer
      title={`Request #${request.id.toString().padStart(4, "0")}`}
      description={request.title}
      actions={
        <Button variant="outline" onClick={() => router.push("/dashboard/procurements")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to List
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info Card */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{request.title}</CardTitle>
                  <CardDescription className="mt-1">
                    Submitted on{" "}
                    {new Date(request.created_at).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </CardDescription>
                </div>
                {getStatusBadge(request.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Description */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  Description
                </div>
                <p className="text-foreground leading-relaxed bg-secondary/50 rounded-lg p-4">{request.description}</p>
              </div>

              {/* Details Grid */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1 bg-secondary/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    Amount
                  </div>
                  <p className="text-2xl font-bold text-primary">${request.amount.toFixed(2)}</p>
                </div>
                <div className="space-y-1 bg-secondary/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Tag className="h-4 w-4" />
                    Category
                  </div>
                  <p className="text-lg font-semibold">{request.category.name}</p>
                </div>
                <div className="space-y-1 bg-secondary/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Created
                  </div>
                  <p className="text-lg font-semibold">{new Date(request.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Rejection Reason */}
              {request.status === "REJECTED" && request.rejection_reason && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                    <XCircle className="h-4 w-4" />
                    Rejection Reason
                  </div>
                  <p className="text-foreground leading-relaxed bg-destructive/10 border border-destructive/30 rounded-lg p-4">
                    {request.rejection_reason}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Manager Actions */}
          {isManager && request.status === "WAITING" && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Review Actions</CardTitle>
                <CardDescription>Approve or reject this procurement request</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <Button
                    onClick={() => setApproveDialogOpen(true)}
                    className="bg-success text-white hover:bg-success/90"
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Approve Request
                  </Button>
                  <Button variant="destructive" onClick={() => setRejectDialogOpen(true)}>
                    <X className="mr-2 h-4 w-4" />
                    Reject Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Requester Info */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base">Requested By</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">{request.requester.full_name}</p>
                  <p className="text-sm text-muted-foreground">{request.requester.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Approval Info */}
          {request.status === "APPROVED" && request.approved_by && (
            <Card className="bg-card border-success/30">
              <CardHeader>
                <CardTitle className="text-base text-success">Approved By</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/20 text-success">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{request.approved_by.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {request.approved_at && new Date(request.approved_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Rejection Info */}
          {request.status === "REJECTED" && request.rejected_by && (
            <Card className="bg-card border-destructive/30">
              <CardHeader>
                <CardTitle className="text-base text-destructive">Rejected By</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/20 text-destructive">
                    <XCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{request.rejected_by.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {request.rejected_at && new Date(request.rejected_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Timeline placeholder for future enhancement */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-medium">Request Created</p>
                    <p className="text-xs text-muted-foreground">{new Date(request.created_at).toLocaleString()}</p>
                  </div>
                </div>
                {request.approved_at && (
                  <div className="flex gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success text-white text-xs">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium">Request Approved</p>
                      <p className="text-xs text-muted-foreground">{new Date(request.approved_at).toLocaleString()}</p>
                    </div>
                  </div>
                )}
                {request.rejected_at && (
                  <div className="flex gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-white text-xs">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium">Request Rejected</p>
                      <p className="text-xs text-muted-foreground">{new Date(request.rejected_at).toLocaleString()}</p>
                    </div>
                  </div>
                )}
                {request.status === "WAITING" && (
                  <div className="flex gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground text-xs">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Awaiting Review</p>
                      <p className="text-xs text-muted-foreground">Pending manager approval</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Approve Confirmation Dialog */}
      <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Approve Request</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to approve this request for ${request.amount.toFixed(2)}? This will authorize the
              procurement team to proceed with the expense.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApprove}
              className="bg-success text-white hover:bg-success/90"
              disabled={formLoading}
            >
              {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Approve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle className="text-foreground">Reject Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this request so the requester understands the decision.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="rejection_reason">Rejection Reason</Label>
            <Textarea
              id="rejection_reason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter the reason for rejection..."
              className="mt-2 min-h-24 bg-secondary"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false)
                setRejectionReason("")
              }}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={formLoading || !rejectionReason.trim()}>
              {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
