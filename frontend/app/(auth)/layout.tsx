"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { CompassIcon } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { FullPageLoader } from "@/components/full-page-loader"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const router = useRouter()

  // Se già loggato, vai direttamente agli eventi
  useEffect(() => {
    if (!loading && user) router.replace("/events")
  }, [user, loading, router])

  if (loading || user) return <FullPageLoader />

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 px-4 py-10">
      <div className="flex items-center gap-2 text-lg font-semibold">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <CompassIcon className="size-5" />
        </span>
        Event of Interest
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
