"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  ClockIcon,
  HistoryIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  NotebookPenIcon,
  PlusIcon,
  SearchIcon,
  TagIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useCurrentUser } from "@/lib/auth"
import { EVENT_CATEGORIES, getCategory } from "@/lib/categories"
import { toInputDate } from "@/lib/format"
import { eventApi, participantApi } from "@/lib/services"
import type { EventResponse, ParticipantResponse } from "@/lib/types"
import { useFetch } from "@/lib/use-fetch"
import { ConfirmDelete } from "@/components/confirm-delete"
import { AddToHistoryDialog } from "@/components/history/add-to-history-dialog"
import { HistoryEntryDialog } from "@/components/history/history-entry-dialog"
import { EmptyState, IconChip, PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
const monthFmt = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
})
const monthShort = new Intl.DateTimeFormat("it-IT", { month: "short" })
const timeFmt = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
})

interface Entry {
  p: ParticipantResponse
  event: EventResponse
}

export default function HistoryPage() {
  const user = useCurrentUser()

  // Lo storico non ha user_id: carico gli eventi dell'utente e tengo
  // solo le voci di storico collegate a quegli eventi (isolamento dati)
  const { data, loading, reload, setData } = useFetch(
    () =>
      Promise.all([
        eventApi.list({ user_id: user.id }),
        participantApi.list(),
      ]).then(([events, participants]) => ({ events, participants })),
    [user.id]
  )

  const entries = useMemo<Entry[]>(() => {
    if (!data) return []
    const byId = new Map(data.events.map((e) => [e.id, e]))
    return data.participants
      .filter((p) => byId.has(p.event_id))
      .map((p) => ({ p, event: byId.get(p.event_id)! }))
      .sort((a, b) => b.p.start_date.localeCompare(a.p.start_date))
  }, [data])

  // Eventi aggiungibili: da fare o preferiti
  const candidates = useMemo(
    () => (data?.events ?? []).filter((e) => e.status !== "DONE"),
    [data]
  )

  // --- Filtri (lato client: lo storico va incrociato con gli eventi) ---
  const [search, setSearch] = useState("")
  const [type, setType] = useState(ALL)
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const hasFilters = search !== "" || type !== ALL || from !== "" || to !== ""

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter(({ p, event }) => {
      const day = toInputDate(p.start_date)
      if (from && day < from) return false
      if (to && day > to) return false
      if (type !== ALL && event.type !== type) return false
      if (q) {
        const text =
          `${event.title} ${event.location ?? ""} ${p.notes ?? ""}`.toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [entries, search, type, from, to])

  // Raggruppo per mese
  const groups = useMemo(() => {
    const map = new Map<string, Entry[]>()
    for (const e of visible) {
      const key = monthFmt.format(new Date(e.p.start_date))
      map.set(key, [...(map.get(key) ?? []), e])
    }
    return [...map.entries()]
  }, [visible])

  // --- Dialog ---
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Entry | null>(null)
  const [deleting, setDeleting] = useState<Entry | null>(null)

  async function confirmDelete(entry: Entry) {
    try {
      await participantApi.remove(entry.p.id)
      setData(
        (d) =>
          d && {
            ...d,
            participants: d.participants.filter((p) => p.id !== entry.p.id),
          }
      )
      toast.success("Rimosso dallo storico")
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
        title="Storico"
        description="Il diario delle attività che hai svolto."
        action={
          <Button onClick={() => setAddOpen(true)}>
            <PlusIcon />
            Aggiungi allo storico
          </Button>
        }
      />

      {/* Filtri */}
      <div className="mb-6 flex flex-col gap-2 lg:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per titolo, località o note…"
            className="bg-background pl-8"
          />
        </div>
        <Select
          items={typeItems}
          value={type}
          onValueChange={(v) => setType(v ?? ALL)}
        >
          <SelectTrigger className="w-full bg-background lg:w-56">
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
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="bg-background lg:w-40"
            aria-label="Dal giorno"
          />
          <span className="text-sm text-muted-foreground">→</span>
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="bg-background lg:w-40"
            aria-label="Al giorno"
          />
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearch("")
              setType(ALL)
              setFrom("")
              setTo("")
            }}
          >
            <XIcon />
            Azzera
          </Button>
        )}
      </div>

      {loading && !data ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title={hasFilters ? "Nessuna attività trovata" : "Lo storico è vuoto"}
          description={
            hasFilters
              ? "Prova a modificare i filtri."
              : 'Quando segni un evento come "Fatto" lo ritrovi qui, con il tuo diario.'
          }
          action={
            !hasFilters && (
              <Button onClick={() => setAddOpen(true)}>
                <PlusIcon />
                Aggiungi allo storico
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map(([month, list]) => (
            <section key={month}>
              <h2 className="mb-3 text-sm font-semibold text-primary capitalize">
                {month} · {list.length} attività
              </h2>
              <div className="flex flex-col gap-3">
                {list.map((entry) => (
                  <HistoryRow
                    key={entry.p.id}
                    entry={entry}
                    onEdit={() => setEditing(entry)}
                    onDelete={() => setDeleting(entry)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <AddToHistoryDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        candidates={candidates}
        onSaved={reload}
      />

      <HistoryEntryDialog
        entry={editing?.p ?? null}
        eventTitle={editing?.event.title}
        onOpenChange={(open) => !open && setEditing(null)}
        onSaved={(updated) =>
          setData(
            (d) =>
              d && {
                ...d,
                participants: d.participants.map((p) =>
                  p.id === updated.id ? updated : p
                ),
              }
          )
        }
      />

      <ConfirmDelete
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Rimuovere dallo storico?"
        description={`La voce "${deleting?.event.title}" e le sue note verranno eliminate. L'evento resterà nella sezione Eventi.`}
        onConfirm={() => deleting && confirmDelete(deleting)}
      />
    </>
  )
}

function HistoryRow({
  entry: { p, event },
  onEdit,
  onDelete,
}: {
  entry: Entry
  onEdit: () => void
  onDelete: () => void
}) {
  const start = new Date(p.start_date)
  const end = new Date(p.end_date)
  const category = getCategory(event.type)
  const sameMoment = p.start_date === p.end_date
  const startTime = timeFmt.format(start)

  return (
    <Card className="flex-row items-start gap-4 p-4">
      {/* Data */}
      <div className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-primary/10 py-1.5 text-primary">
        <span className="text-xl leading-none font-semibold">
          {start.getDate()}
        </span>
        <span className="text-xs capitalize">{monthShort.format(start)}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="text-left leading-snug font-medium hover:underline"
          >
            {event.title}
          </button>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {category && (
            <span className="flex items-center gap-1.5">
              <TagIcon className="size-3.5" />
              {category.label}
            </span>
          )}
          {event.location && (
            <span className="flex items-center gap-1.5">
              <MapPinIcon className="size-3.5" />
              {event.location}
            </span>
          )}
          {!(sameMoment && startTime === "00:00") && (
            <span className="flex items-center gap-1.5">
              <ClockIcon className="size-3.5" />
              {sameMoment ? startTime : `${startTime} – ${timeFmt.format(end)}`}
            </span>
          )}
        </div>
        {p.notes ? (
          <p className="mt-2 line-clamp-3 text-sm whitespace-pre-line">
            {p.notes}
          </p>
        ) : (
          <button
            type="button"
            onClick={onEdit}
            className="mt-2 text-sm text-primary hover:underline"
          >
            + Aggiungi una nota al diario
          </button>
        )}
      </div>

      {category && (
        <span className="hidden sm:block">
          <IconChip icon={category.icon} className={category.chip} />
        </span>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label="Azioni" />}
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={onEdit}>
            <NotebookPenIcon />
            Modifica diario
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2Icon />
            Rimuovi dallo storico
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Card>
  )
}
