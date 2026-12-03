"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  CalendarCheckIcon,
  ExternalLinkIcon,
  GlobeIcon,
  LinkIcon,
  Loader2Icon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  RouteIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useCurrentUser } from "@/lib/auth"
import { hostname, toUrl } from "@/lib/format"
import { eventApi, itineraryApi, linkApi } from "@/lib/services"
import type {
  EventResponse,
  ItineraryResponse,
  Link,
  LinkResponse,
} from "@/lib/types"
import { useFetch } from "@/lib/use-fetch"
import { ConfirmDelete } from "@/components/confirm-delete"
import { EmptyState, IconChip, PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

const ALL = "ALL"
const NONE = "__none"

export default function LinksPage() {
  const user = useCurrentUser()

  // Filtri: evento → API (event_id); testo → lato client
  const [eventId, setEventId] = useState(ALL)
  const [search, setSearch] = useState("")
  const hasFilters = eventId !== ALL || search !== ""

  const { data: owned } = useFetch(
    () =>
      Promise.all([
        eventApi.list({ user_id: user.id }),
        itineraryApi.list({ user_id: user.id }),
      ]).then(([events, itineraries]) => ({ events, itineraries })),
    [user.id]
  )
  const {
    data: links,
    loading,
    reload,
    setData,
  } = useFetch(
    () =>
      linkApi.list({ event_id: eventId === ALL ? undefined : Number(eventId) }),
    [eventId]
  )

  const eventsById = useMemo(
    () => new Map((owned?.events ?? []).map((e) => [e.id, e])),
    [owned]
  )
  const itinerariesById = useMemo(
    () => new Map((owned?.itineraries ?? []).map((i) => [i.id, i])),
    [owned]
  )

  // I link non hanno user_id: mostro quelli collegati a eventi/itinerari
  // dell'utente, più quelli non collegati a nulla
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (links ?? [])
      .filter((l) => {
        const linked = l.event_id != null || l.itinerary_id != null
        return (
          !linked ||
          (l.event_id != null && eventsById.has(l.event_id)) ||
          (l.itinerary_id != null && itinerariesById.has(l.itinerary_id))
        )
      })
      .filter(
        (l) =>
          !q || `${l.title} ${l.description ?? ""}`.toLowerCase().includes(q)
      )
      .sort((a, b) => b.id - a.id)
  }, [links, eventsById, itinerariesById, search])

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LinkResponse | null>(null)
  const [deleting, setDeleting] = useState<LinkResponse | null>(null)

  async function confirmDelete(link: LinkResponse) {
    try {
      await linkApi.remove(link.id)
      setData((list) => list?.filter((l) => l.id !== link.id) ?? null)
      toast.success("Link eliminato")
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const eventItems = Object.fromEntries([
    [ALL, "Tutti gli eventi"],
    ...(owned?.events ?? []).map((e) => [String(e.id), e.title]),
  ])

  return (
    <>
      <PageHeader
        title="Link"
        description="Idee salvate da siti e social, collegate ai tuoi eventi."
        action={
          <Button onClick={openCreate}>
            <PlusIcon />
            Nuovo link
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per indirizzo o descrizione…"
            className="bg-background pl-8"
          />
        </div>
        <Select
          items={eventItems}
          value={eventId}
          onValueChange={(v) => setEventId(v ?? ALL)}
        >
          <SelectTrigger className="w-full bg-background sm:w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tutti gli eventi</SelectItem>
            {(owned?.events ?? []).map((e) => (
              <SelectItem key={e.id} value={String(e.id)}>
                <CalendarCheckIcon />
                {e.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setEventId(ALL)
              setSearch("")
            }}
          >
            <XIcon />
            Azzera
          </Button>
        )}
      </div>

      {(loading && !links) || !owned ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={LinkIcon}
          title={hasFilters ? "Nessun link trovato" : "Nessun link ancora"}
          description={
            hasFilters
              ? "Prova a modificare i filtri."
              : "Hai visto un evento su Instagram o un percorso su un sito? Salva qui il link."
          }
          action={
            !hasFilters && (
              <Button onClick={openCreate}>
                <PlusIcon />
                Nuovo link
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((link) => {
            const ev =
              link.event_id != null ? eventsById.get(link.event_id) : undefined
            const it =
              link.itinerary_id != null
                ? itinerariesById.get(link.itinerary_id)
                : undefined
            return (
              <Card key={link.id} className="flex-row items-start gap-3 p-4">
                <IconChip icon={GlobeIcon} />
                <div className="min-w-0 flex-1">
                  <a
                    href={toUrl(link.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1.5 font-medium hover:text-primary hover:underline"
                  >
                    <span className="truncate">{hostname(link.title)}</span>
                    <ExternalLinkIcon className="size-3.5 shrink-0" />
                  </a>
                  <p className="truncate text-xs text-muted-foreground">
                    {link.title}
                  </p>
                  {link.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm">
                      {link.description}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ev && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
                        <CalendarCheckIcon className="size-3" />
                        {ev.title}
                      </span>
                    )}
                    {it && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
                        <RouteIcon className="size-3" />
                        {it.name || `Itinerario #${it.id}`}
                      </span>
                    )}
                    {!ev && !it && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                        Non collegato
                      </span>
                    )}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Azioni"
                      />
                    }
                  >
                    <MoreHorizontalIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
                      onClick={() => {
                        setEditing(link)
                        setFormOpen(true)
                      }}
                    >
                      <PencilIcon />
                      Modifica
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setDeleting(link)}
                    >
                      <Trash2Icon />
                      Elimina
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Card>
            )
          })}
        </div>
      )}

      <LinkFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        link={editing}
        events={owned?.events ?? []}
        itineraries={owned?.itineraries ?? []}
        onSaved={reload}
      />

      <ConfirmDelete
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Eliminare il link?"
        description={deleting?.title}
        onConfirm={() => deleting && confirmDelete(deleting)}
      />
    </>
  )
}

interface FormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  link: LinkResponse | null
  events: EventResponse[]
  itineraries: ItineraryResponse[]
  onSaved: () => void
}

function LinkFormDialog(props: FormProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {props.open && <LinkForm key={props.link?.id ?? "new"} {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function LinkForm({
  link,
  events,
  itineraries,
  onOpenChange,
  onSaved,
}: FormProps) {
  const [eventId, setEventId] = useState(
    link?.event_id ? String(link.event_id) : NONE
  )
  const [itineraryId, setItineraryId] = useState(
    link?.itinerary_id ? String(link.itinerary_id) : NONE
  )
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const payload: Link = {
      // il contratto non ha un campo url: l'indirizzo va nel titolo
      title: toUrl(String(form.get("url"))),
      description: String(form.get("description")).trim() || null,
      event_id: eventId === NONE ? null : Number(eventId),
      itinerary_id: itineraryId === NONE ? null : Number(itineraryId),
    }
    setSubmitting(true)
    try {
      if (link) await linkApi.update(link.id, payload)
      else await linkApi.create(payload)
      toast.success(link ? "Link aggiornato" : "Link salvato")
      onSaved()
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const eventItems = Object.fromEntries([
    [NONE, "Nessuno"],
    ...events.map((e) => [String(e.id), e.title]),
  ])
  const itineraryItems = Object.fromEntries([
    [NONE, "Nessuno"],
    ...itineraries.map((i) => [String(i.id), i.name || `Itinerario #${i.id}`]),
  ])

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>{link ? "Modifica link" : "Nuovo link"}</DialogTitle>
        <DialogDescription>
          Incolla l&apos;indirizzo e, se vuoi, collegalo a un evento.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="py-4">
        <Field>
          <FieldLabel htmlFor="url">Indirizzo *</FieldLabel>
          <Input
            id="url"
            name="url"
            type="text"
            defaultValue={link?.title ?? ""}
            placeholder="https://www.instagram.com/p/…"
            required
            autoFocus
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="l_desc">Descrizione</FieldLabel>
          <Textarea
            id="l_desc"
            name="description"
            defaultValue={link?.description ?? ""}
            placeholder="Es. Programma della sagra"
            rows={2}
          />
        </Field>
        <Field>
          <FieldLabel>Evento</FieldLabel>
          <Select
            items={eventItems}
            value={eventId}
            onValueChange={(v) => setEventId(v ?? NONE)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Nessuno</SelectItem>
              {events.map((e) => (
                <SelectItem key={e.id} value={String(e.id)}>
                  {e.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Itinerario</FieldLabel>
          <Select
            items={itineraryItems}
            value={itineraryId}
            onValueChange={(v) => setItineraryId(v ?? NONE)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Nessuno</SelectItem>
              {itineraries.map((i) => (
                <SelectItem key={i.id} value={String(i.id)}>
                  {i.name || `Itinerario #${i.id}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>
            Collegarlo ti aiuta a ritrovarlo più facilmente.
          </FieldDescription>
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
        >
          Annulla
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2Icon className="animate-spin" />}
          {link ? "Salva" : "Aggiungi"}
        </Button>
      </DialogFooter>
    </form>
  )
}
