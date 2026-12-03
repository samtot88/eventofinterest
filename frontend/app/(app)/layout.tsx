"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { AppShell } from "@/components/app-shell"
import { FullPageLoader } from "@/components/full-page-loader"

// Tutte le pagine in (app) sono protette: senza utente → /login
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace("/login")
  }, [user, loading, router])

  if (loading || !user) return <FullPageLoader />

  return <AppShell>{children}</AppShell>
}
