"use client"

import { useState } from "react"
import { toast } from "sonner"
import { ArrowRightIcon, Loader2Icon } from "lucide-react"
import { ITINERARY_TYPES } from "@/lib/categories"
import { fromInputDateTime, nowLocalInput, toInputDateTime } from "@/lib/format"
import { itineraryApi, placeApi } from "@/lib/services"
import type { Itinerary, ItineraryResponse } from "@/lib/types"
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
  itinerary?: ItineraryResponse | null
  userId: number
  onSaved: () => void
}

/**
 * Partenza e destinazione vengono salvate anche come luoghi (tabella places)
 * collegati all'itinerario, se non sono già presenti.
 */
async function syncPlaces(
  itineraryId: number,
  names: (string | null | undefined)[]
) {
  const existing = await placeApi.list({ itinerary_id: itineraryId })
  const known = new Set(existing.map((p) => p.name?.trim().toLowerCase()))
  const toCreate = [
    ...new Set(names.map((n) => n?.trim()).filter(Boolean) as string[]),
  ].filter((n) => !known.has(n.toLowerCase()))
  await Promise.all(
    toCreate.map((name) =>
      placeApi.create({
        name: name.slice(0, 50),
        description: null,
        itinerary_id: itineraryId,
      })
    )
  )
  return toCreate.length
}

export function ItineraryFormDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        {props.open && (
          <ItineraryForm key={props.itinerary?.id ?? "new"} {...props} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ItineraryForm({ itinerary, userId, onOpenChange, onSaved }: Props) {
  const [type, setType] = useState(itinerary?.type ?? NONE)
  const [startDate, setStartDate] = useState(
    toInputDateTime(itinerary?.start_date)
  )
  const [endDate, setEndDate] = useState(toInputDateTime(itinerary?.end_date))
  const [submitting, setSubmitting] = useState(false)
  const isEdit = Boolean(itinerary)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (startDate && endDate && endDate < startDate) {
      toast.error("La data di fine non può essere prima dell'inizio")
      return
    }
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name) ?? "").trim() || null

    const payload: Itinerary = {
      name: text("name"),
      type: type === NONE ? null : type,
      start_place: text("start_place"),
      destination: text("destination"),
      description: text("description"),
      start_date: fromInputDateTime(startDate),
      end_date: fromInputDateTime(endDate),
      created_at: itinerary?.created_at ?? fromInputDateTime(nowLocalInput()),
      user_id: userId,
    }

    setSubmitting(true)
    try {
      const saved = itinerary
        ? await itineraryApi.update(itinerary.id, payload)
        : await itineraryApi.create(payload)
      const added = await syncPlaces(saved.id, [
        payload.start_place,
        payload.destination,
      ])
      toast.success(isEdit ? "Itinerario aggiornato" : "Itinerario creato", {
        description: added
          ? `${added} ${added === 1 ? "luogo aggiunto" : "luoghi aggiunti"} a Luoghi`
          : undefined,
      })
      onSaved()
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const typeItems = Object.fromEntries([
    [NONE, "Non specificato"],
    ...ITINERARY_TYPES.map((t) => [t.value, t.label]),
  ])

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "Modifica itinerario" : "Nuovo itinerario"}
        </DialogTitle>
        <DialogDescription>
          Organizza un percorso con partenza, destinazione e date.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="py-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <Field>
            <FieldLabel htmlFor="name">Nome *</FieldLabel>
            <Input
              id="name"
              name="name"
              defaultValue={itinerary?.name ?? ""}
              placeholder="Es. Weekend in Langa"
              required
              autoFocus
            />
          </Field>
          <Field>
            <FieldLabel>Come</FieldLabel>
            <Select
              items={typeItems}
              value={type}
              onValueChange={(v) => setType(v ?? NONE)}
            >
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Non specificato</SelectItem>
                {ITINERARY_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    <t.icon />
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div>
          <div className="grid items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <Field>
              <FieldLabel htmlFor="start_place">Partenza</FieldLabel>
              <Input
                id="start_place"
                name="start_place"
                defaultValue={itinerary?.start_place ?? ""}
                placeholder="Es. Torino"
                maxLength={50}
              />
            </Field>
            <ArrowRightIcon className="mb-2 hidden size-4 text-muted-foreground sm:block" />
            <Field>
              <FieldLabel htmlFor="destination">Destinazione</FieldLabel>
              <Input
                id="destination"
                name="destination"
                defaultValue={itinerary?.destination ?? ""}
                placeholder="Es. Alba"
                maxLength={50}
              />
            </Field>
          </div>
          <FieldDescription className="mt-2">
            Partenza e destinazione vengono salvate automaticamente anche in
            Luoghi.
          </FieldDescription>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="start_date">Dal</FieldLabel>
            <Input
              id="start_date"
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="end_date">Al</FieldLabel>
            <Input
              id="end_date"
              type="datetime-local"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="description">Descrizione</FieldLabel>
          <Textarea
            id="description"
            name="description"
            defaultValue={itinerary?.description ?? ""}
            placeholder="Tappe, mezzi, dove dormire…"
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
          {isEdit ? "Salva" : "Crea"}
        </Button>
      </DialogFooter>
    </form>
  )
}
