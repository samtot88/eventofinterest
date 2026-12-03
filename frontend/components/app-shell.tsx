"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CompassIcon, LogOutIcon } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { SECTIONS, sectionFromPath } from "@/lib/sections"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function UserMenu({ compact = false }: { compact?: boolean }) {
  const { user, logout } = useAuth()
  if (!user) return null
  const initials = `${user.name[0] ?? ""}${user.surname[0] ?? ""}`.toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className={cn(
              "h-auto gap-2 px-2 py-1.5",
              !compact && "w-full justify-start"
            )}
          />
        }
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
          {initials}
        </span>
        {!compact && (
          <span className="flex min-w-0 flex-col items-start text-left">
            <span className="w-full truncate text-sm font-medium">
              {user.name} {user.surname}
            </span>
            <span className="w-full truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {user.name} {user.surname}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout} variant="destructive">
          <LogOutIcon />
          Esci
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Brand() {
  return (
    <Link href="/events" className="flex items-center gap-2 font-semibold">
      <span className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-orange-500 to-violet-600 text-white">
        <CompassIcon className="size-4.5" />
      </span>
      Event of Interest
    </Link>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const current = sectionFromPath(pathname)

  // Il colore della sezione va su <html>: così lo prendono anche
  // dialog e menu, che vengono renderizzati fuori da questo albero (portal)
  useEffect(() => {
    document.documentElement.dataset.section = current.id
    return () => {
      delete document.documentElement.dataset.section
    }
  }, [current.id])

  return (
    <div className="flex min-h-svh">
      {/* Sidebar: tablet e desktop */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r bg-slate-50/70 p-3 md:flex">
        <div className="px-2 py-2">
          <Brand />
        </div>
        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {SECTIONS.map((s) => {
            const active = s.id === current.id
            return (
              <Link
                key={s.id}
                href={s.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? cn(s.activeBg, s.text)
                    : "text-muted-foreground hover:bg-white hover:text-foreground"
                )}
              >
                <s.icon className={cn("size-4", s.text)} />
                {s.label}
              </Link>
            )
          })}
        </nav>
        <UserMenu />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-[linear-gradient(to_bottom,var(--section-tint),var(--background)_240px)]">
        {/* Header: smartphone */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/90 px-4 py-2 backdrop-blur md:hidden">
          <Brand />
          <UserMenu compact />
        </header>

        <main className="flex-1 px-4 pt-6 pb-24 md:px-8 md:pt-8 md:pb-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>

        {/* Bottom navigation: smartphone */}
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
          {SECTIONS.map((s) => {
            const active = s.id === current.id
            return (
              <Link
                key={s.id}
                href={s.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground",
                  active && s.text
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full",
                    active && s.activeBg
                  )}
                >
                  <s.icon className={cn("size-5", s.text)} />
                </span>
                {s.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
