import { CompassIcon } from "lucide-react"
import { cn } from "cn"

/** Colore del logo (anche in public/logo.png) */
export const LOGO_COLOR = "lab(57.1026% 64.2584 89.8886)"

/** Logo unico dell'app: icona bussola colorata, senza sfondo */
export function Logo({ className }: { className?: string }) {
  return (
    <CompassIcon
      aria-hidden
      className={cn("size-7 shrink-0", className)}
      style={{ color: LOGO_COLOR }}
    />
  )
}
