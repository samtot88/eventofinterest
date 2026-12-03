"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2Icon } from "lucide-react"
import { getStatus } from "@/lib/categories"
import { fromInputDateTime, nowLocalInput, toInputDateTime } from "@/lib/format"
import { eventApi, participantApi } from "@/lib/services"
import type { EventResponse } from "@/lib/types"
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

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** eventi non ancora "DONE" (TODO / FAVORITE) */
  candidates: EventResponse[]
  onSaved: () => void
}

/**
 * Aggiunge allo storico un evento TODO/FAVORITE: l'evento passa a DONE
 * (PUT /event/events/{id}) e il backend crea la voce in participants.
 * Se l'utente scrive delle note, le salviamo poi sulla voce di storico.
 */
export function AddToHistoryDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {props.open && <AddForm {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function AddForm({ candidates, onOpenChange, onSaved }: Props) {
  const [eventId, setEventId] = useState<string | null>(null)
  const [date, setDate] = useState(nowLocalInput)
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const items = Object.fromEntries(
    candidates.map((e) => [String(e.id), e.title])
  )

  function selectEvent(value: string | null) {
    setEventId(value)
    const ev = candidates.find((e) => String(e.id) === value)
    if (ev?.planned_date) setDate(toInputDateTime(ev.planned_date))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const event = candidates.find((ev) => String(ev.id) === eventId)
    if (!event) return
    setSubmitting(true)
    try {
      const { id, ...rest } = event
      const planned = fromInputDateTime(date)!
      await eventApi.update(id, {
        ...rest,
        status: "DONE",
        planned_date: planned,
      })
      if (notes.trim()) {
        const [entry] = await participantApi.list({ event_id: id })
        if (entry) {
          const { id: pid, ...p } = entry
          await participantApi.update(pid, { ...p, notes: notes.trim() })
        }
      }
      toast.success("Aggiunto allo storico")
      onSaved()
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>Aggiungi allo storico</DialogTitle>
        <DialogDescription>
          Scegli un evento da fare o preferito: verrà segnato come
          &quot;Fatto&quot;.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="py-4">
        <Field>
          <FieldLabel>Evento *</FieldLabel>
          <Select items={items} value={eventId} onValueChange={selectEvent}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Seleziona un evento" />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((e) => {
                const s = getStatus(e.status)
                return (
                  <SelectItem key={e.id} value={String(e.id)}>
                    <s.icon />
                    {e.title}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          {candidates.length === 0 && (
            <FieldDescription>
              Non ci sono eventi da fare o preferiti. Creane uno nella sezione
              Eventi.
            </FieldDescription>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="h_date">Quando *</FieldLabel>
          <Input
            id="h_date"
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="h_notes">Diario</FieldLabel>
          <Textarea
            id="h_notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Orari, spostamenti, osservazioni…"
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
        <Button type="submit" disabled={!eventId || submitting}>
          {submitting && <Loader2Icon className="animate-spin" />}
          Aggiungi
        </Button>
      </DialogFooter>
    </form>
  )
}
