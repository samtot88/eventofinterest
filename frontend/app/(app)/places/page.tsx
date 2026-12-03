"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  Loader2Icon,
  MapPinIcon,
  MoreHorizontalIcon,
  PencilIcon,
  RouteIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useCurrentUser } from "@/lib/auth"
import { itineraryApi, placeApi } from "@/lib/services"
import type { PlaceResponse } from "@/lib/types"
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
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

export default function PlacesPage() {
  const user = useCurrentUser()
  const [itineraryId, setItineraryId] = useState(ALL)
  const [search, setSearch] = useState("")
  const hasFilters = itineraryId !== ALL || search !== ""

  // I luoghi non hanno user_id: mostro solo quelli degli itinerari dell'utente
  const { data: itineraries } = useFetch(
    () => itineraryApi.list({ user_id: user.id }),
    [user.id]
  )
  const {
    data: places,
    loading,
    setData,
  } = useFetch(
    () =>
      placeApi.list({
        itinerary_id: itineraryId === ALL ? undefined : Number(itineraryId),
      }),
    [itineraryId]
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
    return (places ?? [])
      .filter((p) => itineraryNames.has(p.itinerary_id))
      .filter(
        (p) =>
          !q ||
          `${p.name ?? ""} ${p.description ?? ""}`.toLowerCase().includes(q)
      )
      .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""))
  }, [places, itineraryNames, search])

  const [editing, setEditing] = useState<PlaceResponse | null>(null)
  const [deleting, setDeleting] = useState<PlaceResponse | null>(null)

  async function confirmDelete(place: PlaceResponse) {
    try {
      await placeApi.remove(place.id)
      setData((list) => list?.filter((p) => p.id !== place.id) ?? null)
      toast.success("Luogo eliminato")
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  const itineraryItems = Object.fromEntries([
    [ALL, "Tutti gli itinerari"],
    ...(itineraries ?? []).map((i) => [
      String(i.id),
      i.name || `Itinerario #${i.id}`,
    ]),
  ])

  return (
    <>
      <PageHeader
        title="Luoghi"
        description="Città, borghi e punti di interesse dei tuoi itinerari."
      />

      <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per nome o descrizione…"
            className="bg-background pl-8"
          />
        </div>
        <Select
          items={itineraryItems}
          value={itineraryId}
          onValueChange={(v) => setItineraryId(v ?? ALL)}
        >
          <SelectTrigger className="w-full bg-background sm:w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tutti gli itinerari</SelectItem>
            {(itineraries ?? []).map((i) => (
              <SelectItem key={i.id} value={String(i.id)}>
                <RouteIcon />
                {i.name || `Itinerario #${i.id}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setItineraryId(ALL)
              setSearch("")
            }}
          >
            <XIcon />
            Azzera
          </Button>
        )}
      </div>

      {(loading && !places) || !itineraries ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={MapPinIcon}
          title={hasFilters ? "Nessun luogo trovato" : "Nessun luogo ancora"}
          description={
            hasFilters
              ? "Prova a modificare i filtri."
              : "I luoghi si aggiungono da soli quando crei un itinerario con partenza e destinazione."
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visible.map((place) => (
            <Card key={place.id} className="flex-row items-start gap-3 p-4">
              <IconChip icon={MapPinIcon} />
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setEditing(place)}
                  className="text-left font-medium hover:underline"
                >
                  {place.name || "Senza nome"}
                </button>
                {place.description ? (
                  <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                    {place.description}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditing(place)}
                    className="mt-0.5 block text-sm text-primary hover:underline"
                  >
                    + Aggiungi una descrizione
                  </button>
                )}
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
                  <RouteIcon className="size-3" />
                  {itineraryNames.get(place.itinerary_id)}
                </span>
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
                  <DropdownMenuItem onClick={() => setEditing(place)}>
                    <PencilIcon />
                    Modifica
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDeleting(place)}
                  >
                    <Trash2Icon />
                    Elimina
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Card>
          ))}
        </div>
      )}

      <PlaceDialog
        place={editing}
        onOpenChange={(open) => !open && setEditing(null)}
        onSaved={(updated) =>
          setData(
            (list) =>
              list?.map((p) => (p.id === updated.id ? updated : p)) ?? null
          )
        }
      />

      <ConfirmDelete
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Eliminare il luogo?"
        description={`"${deleting?.name ?? ""}" verrà rimosso dall'itinerario.`}
        onConfirm={() => deleting && confirmDelete(deleting)}
      />
    </>
  )
}

function PlaceDialog({
  place,
  onOpenChange,
  onSaved,
}: {
  place: PlaceResponse | null
  onOpenChange: (open: boolean) => void
  onSaved: (place: PlaceResponse) => void
}) {
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!place) return
    const form = new FormData(e.currentTarget)
    setSubmitting(true)
    try {
      const updated = await placeApi.update(place.id, {
        name: String(form.get("name")).trim() || null,
        description: String(form.get("description")).trim() || null,
        itinerary_id: place.itinerary_id,
      })
      toast.success("Luogo aggiornato")
      onSaved(updated)
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={Boolean(place)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {place && (
          <form key={place.id} onSubmit={onSubmit}>
            <DialogHeader>
              <DialogTitle>Modifica luogo</DialogTitle>
              <DialogDescription>
                Aggiungi una descrizione: cosa vedere, dove mangiare, dove
                parcheggiare.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup className="py-4">
              <Field>
                <FieldLabel htmlFor="pl_name">Nome</FieldLabel>
                <Input
                  id="pl_name"
                  name="name"
                  defaultValue={place.name ?? ""}
                  maxLength={50}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="pl_desc">Descrizione</FieldLabel>
                <Textarea
                  id="pl_desc"
                  name="description"
                  defaultValue={place.description ?? ""}
                  rows={4}
                  autoFocus
                />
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
                Salva
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
