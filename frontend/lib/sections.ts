// Sezioni dell'app: percorso, icona e colore (vedi data-section in globals.css)
import {
  CalendarCheckIcon,
  HistoryIcon,
  LinkIcon,
  MapPinIcon,
  RouteIcon,
  type LucideIcon,
} from "lucide-react"

export type SectionId =
  "events" | "history" | "itineraries" | "places" | "links"

export interface Section {
  id: SectionId
  href: string
  label: string
  icon: LucideIcon
  /** classi Tailwind statiche (devono comparire per intero nel sorgente) */
  text: string
  activeBg: string
}

export const SECTIONS: Section[] = [
  {
    id: "events",
    href: "/events",
    label: "Eventi",
    icon: CalendarCheckIcon,
    text: "text-orange-600",
    activeBg: "bg-orange-50 hover:bg-orange-100",
  },
  {
    id: "history",
    href: "/history",
    label: "Storico",
    icon: HistoryIcon,
    text: "text-emerald-600",
    activeBg: "bg-emerald-50 hover:bg-emerald-100",
  },
  {
    id: "itineraries",
    href: "/itineraries",
    label: "Itinerari",
    icon: RouteIcon,
    text: "text-violet-600",
    activeBg: "bg-violet-50 hover:bg-violet-100",
  },
  {
    id: "places",
    href: "/places",
    label: "Luoghi",
    icon: MapPinIcon,
    text: "text-teal-600",
    activeBg: "bg-teal-50 hover:bg-teal-100",
  },
  {
    id: "links",
    href: "/links",
    label: "Link",
    icon: LinkIcon,
    text: "text-blue-600",
    activeBg: "bg-blue-50 hover:bg-blue-100",
  },
]

export function sectionFromPath(pathname: string): Section {
  return SECTIONS.find((s) => pathname.startsWith(s.href)) ?? SECTIONS[0]
}
