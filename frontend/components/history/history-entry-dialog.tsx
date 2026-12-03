"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2Icon } from "lucide-react"
import { fromInputDateTime, toInputDateTime } from "@/lib/format"
import { participantApi } from "@/lib/services"
import type { ParticipantResponse } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

/** Modifica una voce di storico: orari di inizio/fine e diario (RF08) */
export function HistoryEntryDialog({
  entry,
  eventTitle,
  onOpenChange,
  onSaved,
}: {
  entry: ParticipantResponse | null
  eventTitle?: string
  onOpenChange: (open: boolean) => void
  onSaved: (updated: ParticipantResponse) => void
}) {
  return (
    <Dialog open={Boolean(entry)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {entry && (
          <EntryForm
            key={entry.id}
            entry={entry}
            eventTitle={eventTitle}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function EntryForm({
  entry,
  eventTitle,
  onOpenChange,
  onSaved,
}: {
  entry: ParticipantResponse
  eventTitle?: string
  onOpenChange: (open: boolean) => void
  onSaved: (updated: ParticipantResponse) => void
}) {
  const [start, setStart] = useState(toInputDateTime(entry.start_date))
  const [end, setEnd] = useState(toInputDateTime(entry.end_date))
  const [notes, setNotes] = useState(entry.notes ?? "")
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (end < start) {
      toast.error("La fine non può essere prima dell'inizio")
      return
    }
    setSubmitting(true)
    try {
      const updated = await participantApi.update(entry.id, {
        event_id: entry.event_id,
        start_date: fromInputDateTime(start)!,
        end_date: fromInputDateTime(end)!,
        notes: notes.trim() || null,
      })
      toast.success("Diario aggiornato")
      onSaved(updated)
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
        <DialogTitle>Diario attività</DialogTitle>
        <DialogDescription>{eventTitle}</DialogDescription>
      </DialogHeader>
      <FieldGroup className="py-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="p_start">Inizio *</FieldLabel>
            <Input
              id="p_start"
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="p_end">Fine *</FieldLabel>
            <Input
              id="p_end"
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              required
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="p_notes">Note</FieldLabel>
          <Textarea
            id="p_notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Orari, spostamenti, osservazioni…"
            rows={5}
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
  )
}
