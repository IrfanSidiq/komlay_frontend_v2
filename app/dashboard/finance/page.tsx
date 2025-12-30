"use client"

import { useState, useEffect, useRef } from "react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import { PageContainer } from "@/components/page-container"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Loader2,
  Calendar,
} from "lucide-react"
import { useRouter } from "next/navigation"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface Summary {
  total_income: number
  total_expense: number
  net_profit: number
}

interface Transaction {
  id: number
  customer_name?: string
  original_invoice_id?: number
  category_name?: string
  reason?: string
  total_amount?: number
  amount?: number
  transaction_date: string
}

const CHART_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"]

export default function FinanceDashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [summary, setSummary] = useState<Summary | null>(null)
  const [incomes, setIncomes] = useState<Transaction[]>([])
  const [expenses, setExpenses] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [period, setPeriod] = useState("all")
  const reportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user && user.role !== "FINANCE") {
      router.push("/dashboard")
    }
  }, [user, router])

  const fetchData = async () => {
    try {
      const [summaryData, transactionsData] = await Promise.all([
        api.get<Summary>("/api/v1/finance/summary"),
        api.get<{ incomes: Transaction[]; expenses: Transaction[] }>("/api/v1/finance/transactions"),
      ])
      setSummary(summaryData)
      setIncomes(transactionsData.incomes || [])
      setExpenses(transactionsData.expenses || [])
    } catch (error) {
      console.error("Failed to fetch finance data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const handleExport = async () => {
    setExporting(true)

    try {
      // Create CSV content
      const csvRows = [
        ["Financial Report"],
        [`Generated: ${new Date().toLocaleDateString()}`],
        [],
        ["Summary"],
        ["Total Income", formatCurrency(summary?.total_income || 0)],
        ["Total Expenses", formatCurrency(summary?.total_expense || 0)],
        ["Net Profit", formatCurrency(summary?.net_profit || 0)],
        [],
        ["Recent Income Transactions"],
        ["Date", "Customer", "Amount"],
        ...incomes.map((i) => [
          formatDate(i.transaction_date),
          i.customer_name || "N/A",
          formatCurrency(i.total_amount || 0),
        ]),
        [],
        ["Recent Expense Transactions"],
        ["Date", "Category", "Reason", "Amount"],
        ...expenses.map((e) => [
          formatDate(e.transaction_date),
          e.category_name || "N/A",
          e.reason || "N/A",
          formatCurrency(e.amount || 0),
        ]),
      ]

      const csvContent = csvRows.map((row) => row.join(",")).join("\n")
      const blob = new Blob([csvContent], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `financial-report-${new Date().toISOString().split("T")[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export failed:", error)
      alert("Failed to export report")
    } finally {
      setExporting(false)
    }
  }

  // Prepare chart data
  const barChartData = [
    { name: "Income", value: summary?.total_income || 0, fill: "#22c55e" },
    { name: "Expenses", value: summary?.total_expense || 0, fill: "#ef4444" },
  ]

  // Aggregate expenses by category for pie chart
  const expensesByCategory = expenses.reduce(
    (acc, expense) => {
      const category = expense.category_name || "Other"
      acc[category] = (acc[category] || 0) + (expense.amount || 0)
      return acc
    },
    {} as Record<string, number>,
  )

  const pieChartData = Object.entries(expensesByCategory)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({
      name,
      value,
    }))

  // Prepare monthly trend data
  const monthlyData = [...incomes, ...expenses].reduce(
    (acc, t) => {
      const month = new Date(t.transaction_date).toLocaleDateString("en-US", {
        month: "short",
      })
      if (!acc[month]) {
        acc[month] = { month, income: 0, expense: 0 }
      }
      if ("total_amount" in t && t.total_amount) {
        acc[month].income += t.total_amount
      }
      if ("amount" in t && t.amount && t.category_name) {
        acc[month].expense += t.amount
      }
      return acc
    },
    {} as Record<string, { month: string; income: number; expense: number }>,
  )

  const lineChartData = Object.values(monthlyData).slice(-6)

  if (user?.role !== "FINANCE") {
    return null
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const profitMargin =
    summary?.total_income && summary.total_income > 0
      ? ((summary.net_profit / summary.total_income) * 100).toFixed(1)
      : "0"

  return (
    <PageContainer
      title="Financial Dashboard"
      description="Overview of income, expenses, and financial health"
      actions={
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-40 bg-secondary">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExport} disabled={exporting}>
            {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Export Report
          </Button>
        </div>
      }
    >
      <div ref={reportRef} className="space-y-6">
        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Income</p>
                  <p className="mt-1 text-2xl font-bold text-success">{formatCurrency(summary?.total_income || 0)}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/20">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs text-success">
                <ArrowUpRight className="h-3 w-3" />
                <span>+12.5% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                  <p className="mt-1 text-2xl font-bold text-destructive">
                    {formatCurrency(summary?.total_expense || 0)}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/20">
                  <TrendingDown className="h-6 w-6 text-destructive" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs text-destructive">
                <ArrowDownRight className="h-3 w-3" />
                <span>+8.2% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Net Profit</p>
                  <p
                    className={`mt-1 text-2xl font-bold ${
                      (summary?.net_profit || 0) >= 0 ? "text-primary" : "text-destructive"
                    }`}
                  >
                    {formatCurrency(summary?.net_profit || 0)}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <span>Profit margin: {profitMargin}%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{incomes.length + expenses.length}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                  <span className="text-lg font-bold text-foreground">#</span>
                </div>
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                <span>
                  {incomes.length} incomes, {expenses.length} expenses
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Bar Chart - Income vs Expenses */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Income vs Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis type="number" stroke="#71717a" tickFormatter={(v) => `$${v / 1000}k`} />
                    <YAxis type="category" dataKey="name" stroke="#71717a" />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: "#111113",
                        border: "1px solid #27272a",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#fafafa" }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Line Chart - Trend */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Monthly Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="month" stroke="#71717a" />
                    <YAxis stroke="#71717a" tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: "#111113",
                        border: "1px solid #27272a",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#fafafa" }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="income"
                      stroke="#22c55e"
                      strokeWidth={2}
                      dot={{ fill: "#22c55e" }}
                      name="Income"
                    />
                    <Line
                      type="monotone"
                      dataKey="expense"
                      stroke="#ef4444"
                      strokeWidth={2}
                      dot={{ fill: "#ef4444" }}
                      name="Expenses"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pie Chart and Tables Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Pie Chart - Expense Categories */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Expenses by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                {pieChartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    No expense data available
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {pieChartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{
                          backgroundColor: "#111113",
                          border: "1px solid #27272a",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Incomes Table */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Recent Sales</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Customer</TableHead>
                    <TableHead className="text-right text-muted-foreground">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomes.slice(0, 5).map((income) => (
                    <TableRow key={income.id} className="border-border">
                      <TableCell className="text-muted-foreground">{formatDate(income.transaction_date)}</TableCell>
                      <TableCell className="text-foreground">{income.customer_name || "N/A"}</TableCell>
                      <TableCell className="text-right font-medium text-success">
                        +{formatCurrency(income.total_amount || 0)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {incomes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                        No income transactions
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Recent Expenses Table */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Recent Expenses</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Category</TableHead>
                    <TableHead className="text-right text-muted-foreground">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.slice(0, 5).map((expense) => (
                    <TableRow key={expense.id} className="border-border">
                      <TableCell className="text-muted-foreground">{formatDate(expense.transaction_date)}</TableCell>
                      <TableCell className="text-foreground">{expense.category_name || "N/A"}</TableCell>
                      <TableCell className="text-right font-medium text-destructive">
                        -{formatCurrency(expense.amount || 0)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {expenses.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                        No expense transactions
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
}
