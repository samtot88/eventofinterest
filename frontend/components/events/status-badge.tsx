import { getStatus } from "@/lib/categories"
import type { EventStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

export function StatusBadge({
  status,
  className,
}: {
  status: EventStatus
  className?: string
}) {
  const s = getStatus(status)
  const Icon = s.icon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        s.className,
        className
      )}
    >
      <Icon className="size-3.5" />
      {s.label}
    </span>
  )
}
