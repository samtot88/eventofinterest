"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { FullPageLoader } from "@/components/full-page-loader"

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) router.replace(user ? "/events" : "/login")
  }, [user, loading, router])

  return <FullPageLoader />
}
