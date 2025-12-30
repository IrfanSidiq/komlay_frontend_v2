"use client"

import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <span className="ml-2 text-muted-foreground">Redirecting...</span>
    </div>
  )
}
