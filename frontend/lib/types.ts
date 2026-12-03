// Tipi derivati dal contratto backend (api.json)

export type EventStatus = "FAVORITE" | "TODO" | "DONE"

export interface User {
  id: number
  name: string
  surname: string
  email: string
  interests?: string | null
  role?: string | null
}

export interface NewUser {
  name: string
  surname: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthToken {
  access_token: string
  token_type?: string
}

export interface Event {
  title: string
  type?: string | null
  description?: string | null
  location?: string | null
  planned_date?: string | null
  link?: string | null
  status: EventStatus
  user_id: number
  itinerary_id?: number | null
}

export interface EventResponse extends Event {
  id: number
}

export interface Itinerary {
  created_at?: string | null
  start_place?: string | null
  destination?: string | null
  name?: string | null
  description?: string | null
  type?: string | null
  start_date?: string | null
  end_date?: string | null
  user_id: number
}

export interface ItineraryResponse extends Itinerary {
  id: number
}

export interface Link {
  /** Il contratto non prevede un campo url: il titolo contiene l'URL */
  title: string
  description?: string | null
  event_id?: number | null
  itinerary_id?: number | null
}

export interface LinkResponse extends Link {
  id: number
}

export interface Participant {
  start_date: string
  end_date: string
  notes?: string | null
  event_id: number
}

export interface ParticipantResponse extends Participant {
  id: number
}

export interface Place {
  name?: string | null
  description?: string | null
  itinerary_id: number
}

export interface PlaceResponse extends Place {
  id: number
}
