"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import { PageContainer } from "@/components/page-container"
import { DataTable } from "@/components/data-table"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, Loader2, X, Eye } from "lucide-react"
import { useRouter } from "next/navigation"

interface Customer {
  id: number
  name: string
}

interface Product {
  id: number
  name: string
  price: number
}

interface InvoiceItem {
  product_id: number
  product_name?: string
  quantity: number
  unit_price: number
  subtotal?: number
}

interface Invoice {
  id: number
  customer: Customer
  customer_id: number
  items: InvoiceItem[]
  total_amount: number
  invoice_date: string
}

export default function InvoicesPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  const [formData, setFormData] = useState<{
    customer_id: string
    items: InvoiceItem[]
  }>({
    customer_id: "",
    items: [],
  })

  useEffect(() => {
    if (user && user.role !== "SALES") {
      router.push("/dashboard")
    }
  }, [user, router])

  const fetchData = async () => {
    try {
      const [invoicesData, customersData, productsData] = await Promise.all([
        api.get<Invoice[]>("/api/v1/invoices"),
        api.get<Customer[]>("/api/v1/customers"),
        api.get<Product[]>("/api/v1/products"),
      ])
      setInvoices(invoicesData)
      setCustomers(customersData)
      setProducts(productsData)
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleOpenModal = (invoice?: Invoice) => {
    if (invoice) {
      setSelectedInvoice(invoice)
      setFormData({
        customer_id: invoice.customer_id.toString(),
        items: invoice.items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
      })
    } else {
      setSelectedInvoice(null)
      setFormData({ customer_id: "", items: [] })
    }
    setModalOpen(true)
  }

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: 0, quantity: 1, unit_price: 0 }],
    })
  }

  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    })
  }

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: number) => {
    const newItems = [...formData.items]
    newItems[index] = { ...newItems[index], [field]: value }

    // Auto-fill price when product is selected
    if (field === "product_id") {
      const product = products.find((p) => p.id === value)
      if (product) {
        newItems[index].unit_price = product.price
      }
    }

    setFormData({ ...formData, items: newItems })
  }

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.items.length === 0) {
      alert("Please add at least one item")
      return
    }
    setFormLoading(true)

    try {
      const payload = {
        customer_id: Number.parseInt(formData.customer_id),
        items: formData.items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
      }

      if (selectedInvoice) {
        await api.put(`/api/v1/invoices/${selectedInvoice.id}`, payload)
      } else {
        await api.post("/api/v1/invoices", payload)
      }
      setModalOpen(false)
      fetchData()
    } catch {
      alert("Failed to save invoice")
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedInvoice) return

    try {
      await api.delete(`/api/v1/invoices/${selectedInvoice.id}`)
      setDeleteDialogOpen(false)
      setSelectedInvoice(null)
      fetchData()
    } catch {
      alert("Failed to delete invoice")
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const columns = [
    {
      key: "id",
      header: "Invoice #",
      render: (inv: Invoice) => (
        <span className="font-mono text-primary">INV-{inv.id.toString().padStart(4, "0")}</span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (inv: Invoice) => inv.customer?.name || "Unknown",
    },
    {
      key: "items",
      header: "Items",
      render: (inv: Invoice) => <Badge variant="secondary">{inv.items?.length || 0} items</Badge>,
    },
    {
      key: "total_amount",
      header: "Total",
      render: (inv: Invoice) => (
        <span className="font-semibold text-success">${inv.total_amount?.toFixed(2) || "0.00"}</span>
      ),
    },
    {
      key: "invoice_date",
      header: "Date",
      render: (inv: Invoice) => <span className="text-muted-foreground">{formatDate(inv.invoice_date)}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      render: (inv: Invoice) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedInvoice(inv)
              setViewModalOpen(true)
            }}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenModal(inv)}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedInvoice(inv)
              setDeleteDialogOpen(true)
            }}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  if (user?.role !== "SALES") {
    return null
  }

  return (
    <PageContainer
      title="Invoices"
      description="Manage customer invoices and sales"
      actions={
        <Button onClick={() => handleOpenModal()}>
          <Plus className="mr-2 h-4 w-4" />
          Create Invoice
        </Button>
      }
    >
      <DataTable columns={columns} data={invoices} loading={loading} emptyMessage="No invoices found" />

      {/* Create/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl bg-card">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {selectedInvoice ? "Edit Invoice" : "Create New Invoice"}
            </DialogTitle>
            <DialogDescription>
              {selectedInvoice ? "Update the invoice details" : "Create a new invoice for a customer"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="customer">Customer</Label>
                <Select
                  value={formData.customer_id}
                  onValueChange={(value) => setFormData({ ...formData, customer_id: value })}
                >
                  <SelectTrigger className="bg-secondary">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Invoice Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
                    <Plus className="mr-1 h-3 w-3" />
                    Add Item
                  </Button>
                </div>

                <div className="space-y-3">
                  {formData.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-end gap-3 rounded-lg border border-border bg-secondary/50 p-3"
                    >
                      <div className="flex-1 space-y-1">
                        <Label className="text-xs">Product</Label>
                        <Select
                          value={item.product_id?.toString() || ""}
                          onValueChange={(value) => handleItemChange(index, "product_id", Number.parseInt(value))}
                        >
                          <SelectTrigger className="bg-secondary">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((p) => (
                              <SelectItem key={p.id} value={p.id.toString()}>
                                {p.name} (${p.price})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-24 space-y-1">
                        <Label className="text-xs">Qty</Label>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, "quantity", Number.parseInt(e.target.value) || 1)}
                          className="bg-secondary"
                        />
                      </div>
                      <div className="w-32 space-y-1">
                        <Label className="text-xs">Price</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unit_price}
                          onChange={(e) =>
                            handleItemChange(index, "unit_price", Number.parseFloat(e.target.value) || 0)
                          }
                          className="bg-secondary"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                        className="h-9 w-9 text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}

                  {formData.items.length === 0 && (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      No items added. Click &quot;Add Item&quot; to start.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
                <span className="text-muted-foreground">Total:</span>
                <span className="text-xl font-bold text-success">${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={formLoading}>
                {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {selectedInvoice ? "Save Changes" : "Create Invoice"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Invoice Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-lg bg-card">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Invoice INV-{selectedInvoice?.id.toString().padStart(4, "0")}
            </DialogTitle>
            <DialogDescription>{selectedInvoice && formatDate(selectedInvoice.invoice_date)}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Customer</p>
              <p className="font-medium">{selectedInvoice?.customer?.name}</p>
            </div>
            <div>
              <p className="mb-2 text-sm text-muted-foreground">Items</p>
              <div className="space-y-2">
                {selectedInvoice?.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded bg-secondary px-3 py-2">
                    <span>{item.product_name || `Product #${item.product_id}`}</span>
                    <span className="text-muted-foreground">
                      {item.quantity} x ${item.unit_price?.toFixed(2)} ={" "}
                      <span className="text-foreground">
                        ${(item.subtotal || item.quantity * item.unit_price).toFixed(2)}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="font-medium">Total</span>
              <span className="text-xl font-bold text-success">${selectedInvoice?.total_amount?.toFixed(2)}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Invoice</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete Invoice INV-
              {selectedInvoice?.id.toString().padStart(4, "0")}? This action cannot be undone.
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
