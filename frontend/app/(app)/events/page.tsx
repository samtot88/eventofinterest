"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { CalendarCheckIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react"
import { useCurrentUser } from "@/lib/auth"
import { EVENT_CATEGORIES, STATUSES } from "@/lib/categories"
import { toInputDate } from "@/lib/format"
import { deleteEventCascade, eventApi, itineraryApi } from "@/lib/services"
import type { EventResponse, EventStatus } from "@/lib/types"
import { useFetch } from "@/lib/use-fetch"
import { ConfirmDelete } from "@/components/confirm-delete"
import { EventCard } from "@/components/events/event-card"
import { EventFormDialog } from "@/components/events/event-form-dialog"
import { MarkDoneDialog } from "@/components/events/mark-done-dialog"
import { EmptyState, PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const ALL = "ALL"

export default function EventsPage() {
  const user = useCurrentUser()

  // --- Filtri ---
  // stato e categoria → query string del backend (match esatto)
  // testo (titolo/località) e giorno → filtro lato client (ricerca parziale)
  const [status, setStatus] = useState<string>(ALL)
  const [type, setType] = useState<string>(ALL)
  const [search, setSearch] = useState("")
  const [day, setDay] = useState("")

  const {
    data: events,
    loading,
    reload,
    setData,
  } = useFetch(
    () =>
      eventApi.list({
        user_id: user.id,
        status: status === ALL ? undefined : (status as EventStatus),
        type: type === ALL ? undefined : type,
      }),
    [user.id, status, type]
  )
  const { data: itineraries } = useFetch(
    () => itineraryApi.list({ user_id: user.id }),
    [user.id]
  )

  const itineraryNames = useMemo(
    () =>
      new Map(
        (itineraries ?? []).map((i) => [i.id, i.name || `Itinerario #${i.id}`])
      ),
    [itineraries]
  )

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (events ?? []).filter((e) => {
      if (q && !`${e.title} ${e.location ?? ""}`.toLowerCase().includes(q))
        return false
      if (day && toInputDate(e.planned_date) !== day) return false
      return true
    })
  }, [events, search, day])

  const hasFilters =
    status !== ALL || type !== ALL || search !== "" || day !== ""

  // --- Dialog ---
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<EventResponse | null>(null)
  const [deleting, setDeleting] = useState<EventResponse | null>(null)
  const [markingDone, setMarkingDone] = useState<EventResponse | null>(null)

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(event: EventResponse) {
    setEditing(event)
    setFormOpen(true)
  }

  async function updateStatus(
    event: EventResponse,
    newStatus: EventStatus,
    plannedDate?: string
  ) {
    // DONE senza data → chiedo prima la data (serve per lo storico)
    if (newStatus === "DONE" && !event.planned_date && !plannedDate) {
      setMarkingDone(event)
      return
    }
    const { id, ...rest } = event
    try {
      const updated = await eventApi.update(id, {
        ...rest,
        status: newStatus,
        planned_date: plannedDate ?? event.planned_date,
      })
      setData((list) => list?.map((e) => (e.id === id ? updated : e)) ?? null)
      toast.success(
        newStatus === "DONE"
          ? "Fatto! Aggiunto allo storico"
          : `Stato aggiornato: ${STATUSES.find((s) => s.value === newStatus)?.label}`
      )
      if (status !== ALL) reload()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  async function confirmDelete(event: EventResponse) {
    try {
      await deleteEventCascade(event.id)
      setData((list) => list?.filter((e) => e.id !== event.id) ?? null)
      toast.success("Evento eliminato")
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  const typeItems = Object.fromEntries([
    [ALL, "Tutte le categorie"],
    ...EVENT_CATEGORIES.map((c) => [c.value, c.label]),
  ])

  return (
    <>
      <PageHeader
        title="Eventi"
        description="Le attività che ti interessano, quelle in programma e quelle già fatte."
        action={
          <Button onClick={openCreate}>
            <PlusIcon />
            Nuovo evento
          </Button>
        }
      />

      {/* Filtri */}
      <div className="mb-6 flex flex-col gap-3">
        <Tabs value={status} onValueChange={(v) => setStatus(String(v))}>
          <TabsList className="w-full sm:w-fit">
            <TabsTrigger value={ALL}>Tutti</TabsTrigger>
            {STATUSES.map((s) => (
              <TabsTrigger key={s.value} value={s.value}>
                <s.icon />
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sm:hidden">{s.label.split(" ")[0]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca per titolo o località…"
              className="bg-background pl-8"
            />
          </div>
          <Select
            items={typeItems}
            value={type}
            onValueChange={(v) => setType(v ?? ALL)}
          >
            <SelectTrigger className="w-full bg-background sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tutte le categorie</SelectItem>
              {EVENT_CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  <c.icon />
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="w-full bg-background sm:w-44"
            aria-label="Filtra per data"
          />
          {hasFilters && (
            <Button
              variant="ghost"
              onClick={() => {
                setStatus(ALL)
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
      </div>

      {/* Lista */}
      {loading && !events ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={CalendarCheckIcon}
          title={hasFilters ? "Nessun evento trovato" : "Nessun evento ancora"}
          description={
            hasFilters
              ? "Prova a modificare i filtri."
              : "Salva la prima idea: una sagra, un trekking, un borgo da visitare."
          }
          action={
            !hasFilters && (
              <Button onClick={openCreate}>
                <PlusIcon />
                Nuovo evento
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              itineraryName={
                event.itinerary_id
                  ? itineraryNames.get(event.itinerary_id)
                  : undefined
              }
              onEdit={() => openEdit(event)}
              onDelete={() => setDeleting(event)}
              onStatusChange={(s) => updateStatus(event, s)}
            />
          ))}
        </div>
      )}

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        event={editing}
        userId={user.id}
        itineraries={itineraries ?? []}
        onSaved={reload}
      />

      <MarkDoneDialog
        event={markingDone}
        onOpenChange={(open) => !open && setMarkingDone(null)}
        onConfirm={(date) => {
          if (markingDone) updateStatus(markingDone, "DONE", date)
          setMarkingDone(null)
        }}
      />

      <ConfirmDelete
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Eliminare l'evento?"
        description={`"${deleting?.title}" verrà eliminato definitivamente, insieme alla sua voce nello storico. I link associati resteranno salvati.`}
        onConfirm={() => deleting && confirmDelete(deleting)}
      />
    </>
  )
}
