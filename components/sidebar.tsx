"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth, type User } from "@/context/auth-context"
import { cn } from "@/lib/utils"
import { Users, Package, UserCircle, FileText, ClipboardList, LayoutDashboard, LogOut, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const getNavItems = (role: User["role"] | undefined): NavItem[] => {
  switch (role) {
    case "ADMIN":
      return [{ label: "Users", href: "/dashboard/users", icon: Users }]
    case "SALES":
      return [
        { label: "Products", href: "/dashboard/products", icon: Package },
        { label: "Customers", href: "/dashboard/customers", icon: UserCircle },
        { label: "Invoices", href: "/dashboard/invoices", icon: FileText },
      ]
    case "PROCUREMENT":
      return [{ label: "Procurements", href: "/dashboard/procurements", icon: ClipboardList }]
    case "MANAGER":
      return [{ label: "Procurements", href: "/dashboard/procurements", icon: ClipboardList }]
    case "FINANCE":
      return [{ label: "Dashboard", href: "/dashboard/finance", icon: LayoutDashboard }]
    default:
      return []
  }
}

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const navItems = getNavItems(user?.role)

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <Building2 className="h-6 w-6 text-primary" />
        <span className="text-lg font-semibold text-foreground">Komlay ERP</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Modules</p>
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-border p-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-secondary px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary">
            <UserCircle className="h-4 w-4" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-foreground">{user?.role || "User"}</p>
            <p className="text-xs text-muted-foreground">Role</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  )
}
