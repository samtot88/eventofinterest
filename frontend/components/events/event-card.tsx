"use client"

import {
  CalendarIcon,
  ExternalLinkIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  PencilIcon,
  RouteIcon,
  TagIcon,
  Trash2Icon,
} from "lucide-react"
import { getCategory, STATUSES } from "@/lib/categories"
import { formatDateTime, hostname, toUrl } from "@/lib/format"
import type { EventResponse, EventStatus } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconChip } from "@/components/page-header"
import { StatusBadge } from "./status-badge"

interface Props {
  event: EventResponse
  itineraryName?: string
  onEdit: () => void
  onDelete: () => void
  onStatusChange: (status: EventStatus) => void
}

export function EventCard({
  event,
  itineraryName,
  onEdit,
  onDelete,
  onStatusChange,
}: Props) {
  const category = getCategory(event.type)
  const CategoryIcon = category?.icon ?? TagIcon

  return (
    <Card className="gap-0 py-0 transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          <IconChip
            icon={CategoryIcon}
            className={category?.chip ?? "bg-slate-100 text-slate-500"}
          />
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onEdit}
              className="line-clamp-2 text-left leading-snug font-medium hover:underline"
            >
              {event.title}
            </button>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {category?.label ?? "Senza categoria"}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label="Azioni" />
              }
            >
              <MoreHorizontalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={onEdit}>
                <PencilIcon />
                Modifica
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Cambia stato</DropdownMenuLabel>
                {STATUSES.map((s) => (
                  <DropdownMenuItem
                    key={s.value}
                    disabled={s.value === event.status}
                    onClick={() => onStatusChange(s.value)}
                  >
                    <s.icon />
                    {s.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2Icon />
                Elimina
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          {event.planned_date && (
            <li className="flex items-center gap-2">
              <CalendarIcon className="size-4 shrink-0" />
              <span className="truncate">
                {formatDateTime(event.planned_date)}
              </span>
            </li>
          )}
          {event.location && (
            <li className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0" />
              <span className="truncate">{event.location}</span>
            </li>
          )}
          {itineraryName && (
            <li className="flex items-center gap-2">
              <RouteIcon className="size-4 shrink-0" />
              <span className="truncate">{itineraryName}</span>
            </li>
          )}
          {event.link && (
            <li className="flex items-center gap-2">
              <ExternalLinkIcon className="size-4 shrink-0" />
              <a
                href={toUrl(event.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-primary hover:underline"
              >
                {hostname(event.link)}
              </a>
            </li>
          )}
        </ul>

        {event.description && (
          <p className="line-clamp-2 text-sm">{event.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-1">
          <StatusBadge status={event.status} />
        </div>
      </CardContent>
    </Card>
  )
}
