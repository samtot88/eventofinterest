// Categorie di attività (CANVAS.md) e stati degli eventi.
// Estensibilità: per aggiungere una categoria basta aggiungere una voce qui,
// il backend salva il valore come semplice stringa nel campo "type".
import {
  BikeIcon,
  CarIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  FootprintsIcon,
  HeartIcon,
  LandmarkIcon,
  MountainIcon,
  PartyPopperIcon,
  RouteIcon,
  ShuffleIcon,
  SunIcon,
  TagIcon,
  TrainFrontIcon,
  type LucideIcon,
} from "lucide-react"
import type { EventStatus } from "@/lib/types"

export interface Category {
  value: string
  label: string
  icon: LucideIcon
  /** classi Tailwind per il "chip" colorato (sfondo + testo) */
  chip: string
}

export const EVENT_CATEGORIES: Category[] = [
  {
    value: "TREKKING",
    label: "Trekking ed escursioni",
    icon: MountainIcon,
    chip: "bg-lime-100 text-lime-700",
  },
  {
    value: "EVENTO",
    label: "Eventi, sagre e festival",
    icon: PartyPopperIcon,
    chip: "bg-pink-100 text-pink-600",
  },
  {
    value: "VISITA",
    label: "Borghi, città e parchi",
    icon: LandmarkIcon,
    chip: "bg-amber-100 text-amber-700",
  },
  {
    value: "ITINERARIO",
    label: "Itinerari turistici",
    icon: RouteIcon,
    chip: "bg-violet-100 text-violet-600",
  },
  {
    value: "PERSONALE",
    label: "Giornate libere",
    icon: SunIcon,
    chip: "bg-sky-100 text-sky-600",
  },
]

/** Modalità di viaggio per gli itinerari (campo "type" dell'itinerario) */
export const ITINERARY_TYPES: Category[] = [
  {
    value: "A_PIEDI",
    label: "A piedi",
    icon: FootprintsIcon,
    chip: "bg-lime-100 text-lime-700",
  },
  {
    value: "BICI",
    label: "In bici",
    icon: BikeIcon,
    chip: "bg-sky-100 text-sky-600",
  },
  {
    value: "AUTO",
    label: "In auto",
    icon: CarIcon,
    chip: "bg-amber-100 text-amber-700",
  },
  {
    value: "TRENO",
    label: "In treno",
    icon: TrainFrontIcon,
    chip: "bg-pink-100 text-pink-600",
  },
  {
    value: "MISTO",
    label: "Misto",
    icon: ShuffleIcon,
    chip: "bg-violet-100 text-violet-600",
  },
]

function findIn(list: Category[], value?: string | null): Category | null {
  if (!value) return null
  return (
    list.find((c) => c.value === value) ?? {
      value,
      label: value,
      icon: TagIcon,
      chip: "bg-slate-100 text-slate-600",
    }
  )
}

export const getCategory = (value?: string | null) =>
  findIn(EVENT_CATEGORIES, value)
export const getItineraryType = (value?: string | null) =>
  findIn(ITINERARY_TYPES, value)

export const STATUSES: {
  value: EventStatus
  label: string
  icon: LucideIcon
  className: string
}[] = [
  {
    value: "TODO",
    label: "Da fare",
    icon: CircleDashedIcon,
    className: "bg-slate-100 text-slate-600",
  },
  {
    value: "FAVORITE",
    label: "Preferito",
    icon: HeartIcon,
    className: "bg-rose-50 text-rose-600",
  },
  {
    value: "DONE",
    label: "Fatto",
    icon: CheckCircle2Icon,
    className: "bg-emerald-50 text-emerald-700",
  },
]

export function getStatus(value: EventStatus) {
  return STATUSES.find((s) => s.value === value) ?? STATUSES[0]
}
