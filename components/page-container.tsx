import type React from "react"
import { Header } from "@/components/header"

interface PageContainerProps {
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function PageContainer({ title, description, actions, children }: PageContainerProps) {
  return (
    <div className="flex h-screen flex-col">
      <Header title={title} description={description} />
      <div className="flex-1 overflow-auto p-6">
        {actions && (
          <div className="mb-6 flex items-center justify-between">
            <div />
            <div className="flex items-center gap-3">{actions}</div>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
