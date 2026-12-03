// Utility per date: il backend usa datetime "naive" (senza fuso)

/** "2026-12-03T10:30:00" → valore per <input type="datetime-local"> */
export function toInputDateTime(value?: string | null): string {
  return value ? value.slice(0, 16) : ""
}

/** valore di <input type="datetime-local"> → stringa per il backend */
export function fromInputDateTime(value: string): string | null {
  return value ? `${value}:00` : null
}

/** "2026-12-03T10:30:00" → "2026-12-03" */
export function toInputDate(value?: string | null): string {
  return value ? value.slice(0, 10) : ""
}

const dateFmt = new Intl.DateTimeFormat("it-IT", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
})
const timeFmt = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
})

export function formatDate(value?: string | null): string {
  if (!value) return ""
  return dateFmt.format(new Date(value))
}

export function formatDateTime(value?: string | null): string {
  if (!value) return ""
  const d = new Date(value)
  const time = timeFmt.format(d)
  return time === "00:00" ? dateFmt.format(d) : `${dateFmt.format(d)} · ${time}`
}

/** Restituisce l'host di un URL (per mostrare link compatti) */
export function hostname(url?: string | null): string {
  if (!url) return ""
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/** Data/ora attuale (locale) nel formato di <input type="datetime-local"> */
export function nowLocalInput(): string {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}
