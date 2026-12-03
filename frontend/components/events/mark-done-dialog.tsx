"use client"

import { useState } from "react"
import { CheckCircle2Icon } from "lucide-react"
import { fromInputDateTime, nowLocalInput } from "@/lib/format"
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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/**
 * Per finire nello storico un evento "DONE" deve avere planned_date:
 * se manca, chiediamo quando è stato svolto.
 */
export function MarkDoneDialog({
  event,
  onOpenChange,
  onConfirm,
}: {
  event: EventResponse | null
  onOpenChange: (open: boolean) => void
  onConfirm: (plannedDate: string) => void
}) {
  const [date, setDate] = useState(nowLocalInput)

  return (
    <Dialog open={Boolean(event)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onConfirm(fromInputDateTime(date)!)
          }}
        >
          <DialogHeader>
            <DialogTitle>Quando l&apos;hai fatto?</DialogTitle>
            <DialogDescription>
              Indica la data di &quot;{event?.title}&quot; per aggiungerlo allo
              storico.
            </DialogDescription>
          </DialogHeader>
          <Field className="py-4">
            <FieldLabel htmlFor="done_date">Data</FieldLabel>
            <Input
              id="done_date"
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annulla
            </Button>
            <Button type="submit">
              <CheckCircle2Icon />
              Segna come fatto
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
