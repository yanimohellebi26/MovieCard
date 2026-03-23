"use client"

import type { ReactNode } from "react"
import { AuthProvider } from "@/lib/hooks/use-auth"
import { ToastProvider } from "@/components/ui/toast"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        {children}
      </ToastProvider>
    </AuthProvider>
  )
}
