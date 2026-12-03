"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  ArrowRightIcon,
  CalendarIcon,
  CalendarCheckIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  RouteIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useCurrentUser } from "@/lib/auth"
import { getItineraryType, ITINERARY_TYPES } from "@/lib/categories"
import { formatDate, toInputDate } from "@/lib/format"
import {
  deleteItineraryCascade,
  eventApi,
  itineraryApi,
  placeApi,
} from "@/lib/services"
import type {
  EventResponse,
  ItineraryResponse,
  PlaceResponse,
} from "@/lib/types"
import { useFetch } from "@/lib/use-fetch"
import { ConfirmDelete } from "@/components/confirm-delete"
import { ItineraryFormDialog } from "@/components/itineraries/itinerary-form-dialog"
import { EmptyState, IconChip, PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

const ALL = "ALL"

export default function ItinerariesPage() {
  const user = useCurrentUser()

  // Filtri: tipo → API (match esatto); testo e giorno → lato client
  const [type, setType] = useState(ALL)
  const [search, setSearch] = useState("")
  const [day, setDay] = useState("")
  const hasFilters = type !== ALL || search !== "" || day !== ""

  const {
    data: itineraries,
    loading,
    reload,
    setData,
  } = useFetch(
    () =>
      itineraryApi.list({
        user_id: user.id,
        type: type === ALL ? undefined : type,
      }),
    [user.id, type]
  )
  // Eventi e luoghi per mostrare cosa contiene ogni itinerario
  const { data: extra, reload: reloadExtra } = useFetch(
    () =>
      Promise.all([eventApi.list({ user_id: user.id }), placeApi.list()]).then(
        ([events, places]) => ({ events, places })
      ),
    [user.id]
  )

  const eventsBy = useMemo(
    () => groupBy(extra?.events ?? [], (e) => e.itinerary_id),
    [extra]
  )
  const placesBy = useMemo(
    () => groupBy(extra?.places ?? [], (p) => p.itinerary_id),
    [extra]
  )

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (itineraries ?? []).filter((i) => {
      if (q) {
        const text = `${i.name ?? ""} ${i.start_place ?? ""} ${i.destination ?? ""} ${i.description ?? ""}`
        if (!text.toLowerCase().includes(q)) return false
      }
      if (day) {
        const start = toInputDate(i.start_date)
        const end = toInputDate(i.end_date) || start
        if (!start || day < start || day > end) return false
      }
      return true
    })
  }, [itineraries, search, day])

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ItineraryResponse | null>(null)
  const [deleting, setDeleting] = useState<ItineraryResponse | null>(null)

  async function confirmDelete(it: ItineraryResponse) {
    try {
      await deleteItineraryCascade(it.id)
      setData((list) => list?.filter((i) => i.id !== it.id) ?? null)
      reloadExtra()
      toast.success("Itinerario eliminato")
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  const typeItems = Object.fromEntries([
    [ALL, "Tutti i tipi"],
    ...ITINERARY_TYPES.map((t) => [t.value, t.label]),
  ])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Itinerari"
        description="Percorsi con partenza, destinazione e tappe."
        action={
          <Button onClick={openCreate}>
            <PlusIcon />
            Nuovo itinerario
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per nome, partenza o destinazione…"
            className="bg-background pl-8"
          />
        </div>
        <Select
          items={typeItems}
          value={type}
          onValueChange={(v) => setType(v ?? ALL)}
        >
          <SelectTrigger className="w-full bg-background sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tutti i tipi</SelectItem>
            {ITINERARY_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                <t.icon />
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="w-full bg-background sm:w-44"
          aria-label="Itinerari attivi in questo giorno"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setType(ALL)
              setSearch("")
              setDay("")
            }}
          >
            <XIcon />
            Azzera
          </Button>
        )}
      </div>

      {loading && !itineraries ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={RouteIcon}
          title={
            hasFilters
              ? "Nessun itinerario trovato"
              : "Nessun itinerario ancora"
          }
          description={
            hasFilters
              ? "Prova a modificare i filtri."
              : "Crea un percorso e collega gli eventi che vuoi fare lungo la strada."
          }
          action={
            !hasFilters && (
              <Button onClick={openCreate}>
                <PlusIcon />
                Nuovo itinerario
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((it) => (
            <ItineraryCard
              key={it.id}
              itinerary={it}
              events={eventsBy.get(it.id) ?? []}
              places={placesBy.get(it.id) ?? []}
              onEdit={() => {
                setEditing(it)
                setFormOpen(true)
              }}
              onDelete={() => setDeleting(it)}
            />
          ))}
        </div>
      )}

      <ItineraryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        itinerary={editing}
        userId={user.id}
        onSaved={() => {
          reload()
          reloadExtra()
        }}
      />

      <ConfirmDelete
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Eliminare l'itinerario?"
        description={`"${deleting?.name ?? ""}" e i suoi luoghi verranno eliminati. Gli eventi e i link collegati resteranno salvati.`}
        onConfirm={() => deleting && confirmDelete(deleting)}
      />
    </>
  )
}

function groupBy<T>(list: T[], key: (item: T) => number | null | undefined) {
  const map = new Map<number, T[]>()
  for (const item of list) {
    const k = key(item)
    if (k != null) map.set(k, [...(map.get(k) ?? []), item])
  }
  return map
}

function ItineraryCard({
  itinerary: it,
  events,
  places,
  onEdit,
  onDelete,
}: {
  itinerary: ItineraryResponse
  events: EventResponse[]
  places: PlaceResponse[]
  onEdit: () => void
  onDelete: () => void
}) {
  const kind = getItineraryType(it.type)
  const dates =
    it.start_date &&
    it.end_date &&
    toInputDate(it.start_date) !== toInputDate(it.end_date)
      ? `${formatDate(it.start_date)} → ${formatDate(it.end_date)}`
      : formatDate(it.start_date ?? it.end_date)

  return (
    <Card className="gap-0 py-0 transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          <IconChip
            icon={kind?.icon ?? RouteIcon}
            className={kind?.chip ?? "bg-violet-100 text-violet-600"}
          />
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onEdit}
              className="line-clamp-2 text-left leading-snug font-medium hover:underline"
            >
              {it.name || `Itinerario #${it.id}`}
            </button>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {kind?.label ?? "Itinerario"}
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
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={onEdit}>
                <PencilIcon />
                Modifica
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2Icon />
                Elimina
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {(it.start_place || it.destination) && (
          <div className="flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2 text-sm font-medium">
            <span className="truncate">{it.start_place || "?"}</span>
            <ArrowRightIcon className="size-4 shrink-0 text-primary" />
            <span className="truncate">{it.destination || "?"}</span>
          </div>
        )}

        <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          {dates && (
            <li className="flex items-center gap-2">
              <CalendarIcon className="size-4 shrink-0" />
              <span className="truncate">{dates}</span>
            </li>
          )}
          {events.length > 0 && (
            <li className="flex items-start gap-2">
              <CalendarCheckIcon className="mt-0.5 size-4 shrink-0" />
              <span className="line-clamp-2">
                {events.map((e) => e.title).join(", ")}
              </span>
            </li>
          )}
        </ul>

        {it.description && (
          <p className="line-clamp-2 text-sm">{it.description}</p>
        )}

        {places.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {places.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700"
              >
                <MapPinIcon className="size-3" />
                {p.name}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
