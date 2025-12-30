"use client"

import { useAuth } from "@/context/auth-context"

interface HeaderProps {
  title: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  const { user } = useAuth()

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5">
        <span className="text-sm text-muted-foreground">Signed in as</span>
        <span className="rounded bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">{user?.role}</span>
      </div>
    </header>
  )
}
