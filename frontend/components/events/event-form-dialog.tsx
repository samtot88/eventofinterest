"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2Icon } from "lucide-react"
import { EVENT_CATEGORIES, STATUSES } from "@/lib/categories"
import { fromInputDateTime, toInputDateTime } from "@/lib/format"
import { eventApi } from "@/lib/services"
import type {
  Event,
  EventResponse,
  EventStatus,
  ItineraryResponse,
} from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Textarea } from "@/components/ui/textarea"

const NONE = "__none"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Evento da modificare; se assente si crea un nuovo evento */
  event?: EventResponse | null
  userId: number
  itineraries: ItineraryResponse[]
  onSaved: () => void
}

export function EventFormDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        {/* key: resetta lo stato del form a ogni apertura */}
        {props.open && <EventForm key={props.event?.id ?? "new"} {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function EventForm({
  event,
  userId,
  itineraries,
  onOpenChange,
  onSaved,
}: Props) {
  const [type, setType] = useState(event?.type ?? NONE)
  const [status, setStatus] = useState<EventStatus>(event?.status ?? "TODO")
  const [itineraryId, setItineraryId] = useState(
    event?.itinerary_id ? String(event.itinerary_id) : NONE
  )
  const [plannedDate, setPlannedDate] = useState(
    toInputDateTime(event?.planned_date)
  )
  const [submitting, setSubmitting] = useState(false)

  const isEdit = Boolean(event)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name) ?? "").trim() || null

    const payload: Event = {
      title: String(form.get("title")).trim(),
      type: type === NONE ? null : type,
      description: text("description"),
      location: text("location"),
      planned_date: fromInputDateTime(plannedDate),
      link: text("link"),
      status,
      user_id: userId,
      itinerary_id: itineraryId === NONE ? null : Number(itineraryId),
    }

    setSubmitting(true)
    try {
      if (event) await eventApi.update(event.id, payload)
      else await eventApi.create(payload)
      toast.success(isEdit ? "Evento aggiornato" : "Evento aggiunto")
      onSaved()
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const typeItems = Object.fromEntries([
    [NONE, "Nessuna"],
    ...EVENT_CATEGORIES.map((c) => [c.value, c.label]),
  ])
  const statusItems = Object.fromEntries(
    STATUSES.map((s) => [s.value, s.label])
  )
  const itineraryItems = Object.fromEntries([
    [NONE, "Nessuno"],
    ...itineraries.map((i) => [String(i.id), i.name || `Itinerario #${i.id}`]),
  ])

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>{isEdit ? "Modifica evento" : "Nuovo evento"}</DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Aggiorna le informazioni dell'attività."
            : "Basta un titolo: il resto puoi aggiungerlo dopo."}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="py-4">
        <Field>
          <FieldLabel htmlFor="title">Titolo *</FieldLabel>
          <Input
            id="title"
            name="title"
            defaultValue={event?.title}
            placeholder="Es. Sagra del tartufo"
            required
            autoFocus
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>Categoria</FieldLabel>
            <Select
              items={typeItems}
              value={type}
              onValueChange={(v) => setType(v ?? NONE)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Nessuna</SelectItem>
                {EVENT_CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    <c.icon />
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Stato</FieldLabel>
            <Select
              items={statusItems}
              value={status}
              onValueChange={(v) => v && setStatus(v as EventStatus)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    <s.icon />
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="planned_date">Data pianificata</FieldLabel>
            <Input
              id="planned_date"
              type="datetime-local"
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
              required={status === "DONE"}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="location">Località</FieldLabel>
            <Input
              id="location"
              name="location"
              defaultValue={event?.location ?? ""}
              placeholder="Es. Alba (CN)"
            />
          </Field>
        </div>
        {status === "DONE" && (
          <FieldDescription className="-mt-2">
            Gli eventi &quot;Fatto&quot; con una data vengono aggiunti allo
            storico.
          </FieldDescription>
        )}

        <Field>
          <FieldLabel htmlFor="link">Link</FieldLabel>
          <Input
            id="link"
            name="link"
            type="url"
            defaultValue={event?.link ?? ""}
            placeholder="https://instagram.com/…"
          />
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
        </Field>

        <Field>
          <FieldLabel htmlFor="description">Note</FieldLabel>
          <Textarea
            id="description"
            name="description"
            defaultValue={event?.description ?? ""}
            placeholder="Orari, come arrivare, cosa portare…"
            rows={3}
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
          {isEdit ? "Salva" : "Aggiungi"}
        </Button>
      </DialogFooter>
    </form>
  )
}
