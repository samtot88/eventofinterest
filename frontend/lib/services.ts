// Una funzione per ogni endpoint del contratto backend
import { api } from "@/lib/api"
import type {
  AuthToken,
  Event,
  EventResponse,
  EventStatus,
  Itinerary,
  ItineraryResponse,
  Link,
  LinkResponse,
  LoginRequest,
  NewUser,
  Participant,
  ParticipantResponse,
  Place,
  PlaceResponse,
  User,
} from "@/lib/types"

// ---- User ----
export const userApi = {
  signup: (data: NewUser) => api.post<User>("/user/signup", data),
  login: (data: LoginRequest) => api.post<AuthToken>("/user/login", data),
  me: () => api.get<User>("/user/me"),
}

// ---- Event ----
export interface EventFilters {
  title?: string
  type?: string
  location?: string
  status?: EventStatus
  planned_date?: string
  user_id?: number
  itinerary_id?: number
}

export const eventApi = {
  list: (filters: EventFilters = {}) =>
    api.get<EventResponse[]>("/event/events", { ...filters }),
  get: (id: number) => api.get<EventResponse>(`/event/events/${id}`),
  create: (data: Event) => api.post<EventResponse>("/event/event", data),
  update: (id: number, data: Event) =>
    api.put<EventResponse>(`/event/events/${id}`, data),
  remove: (id: number) => api.delete(`/event/events/${id}`),
}

// ---- Itinerary ----
export interface ItineraryFilters {
  start_place?: string
  destination?: string
  name?: string
  description?: string
  type?: string
  user_id?: number
}

export const itineraryApi = {
  list: (filters: ItineraryFilters = {}) =>
    api.get<ItineraryResponse[]>("/itinerary/itineraries", { ...filters }),
  get: (id: number) =>
    api.get<ItineraryResponse>(`/itinerary/itineraries/${id}`),
  create: (data: Itinerary) =>
    api.post<ItineraryResponse>("/itinerary/itinerary", data),
  update: (id: number, data: Itinerary) =>
    api.put<ItineraryResponse>(`/itinerary/itineraries/${id}`, data),
  remove: (id: number) => api.delete(`/itinerary/itineraries/${id}`),
}

// ---- Place ----
export const placeApi = {
  list: (filters: { name?: string; itinerary_id?: number } = {}) =>
    api.get<PlaceResponse[]>("/place/places", { ...filters }),
  create: (data: Place) => api.post<PlaceResponse>("/place/place", data),
  update: (id: number, data: Place) =>
    api.put<PlaceResponse>(`/place/places/${id}`, data),
  remove: (id: number) => api.delete(`/place/places/${id}`),
}

// ---- Link ----
export const linkApi = {
  list: (filters: { event_id?: number; itinerary_id?: number } = {}) =>
    api.get<LinkResponse[]>("/link/links", { ...filters }),
  create: (data: Link) => api.post<LinkResponse>("/link/link", data),
  update: (id: number, data: Link) =>
    api.put<LinkResponse>(`/link/links/${id}`, data),
  remove: (id: number) => api.delete(`/link/links/${id}`),
}

// ---- Participant (storico) ----
export const participantApi = {
  list: (filters: { event_id?: number } = {}) =>
    api.get<ParticipantResponse[]>("/participant/participants", { ...filters }),
  create: (data: Participant) =>
    api.post<ParticipantResponse>("/participant/participant", data),
  update: (id: number, data: Participant) =>
    api.put<ParticipantResponse>(`/participant/participants/${id}`, data),
  remove: (id: number) => api.delete(`/participant/participants/${id}`),
}

// ---- Eliminazioni "a cascata" ----
// Lo schema DB ha vincoli che bloccano la DELETE se esistono righe collegate
// (participants.event_id e places.itinerary_id NOT NULL, links.event_id senza
// ON DELETE). Prima di eliminare puliamo i collegamenti usando solo le API.

/** Elimina un evento: rimuove le voci di storico e scollega i link */
export async function deleteEventCascade(eventId: number) {
  const [participants, links] = await Promise.all([
    participantApi.list({ event_id: eventId }),
    linkApi.list({ event_id: eventId }),
  ])
  await Promise.all([
    ...participants.map((p) => participantApi.remove(p.id)),
    ...links.map(({ id, ...link }) =>
      linkApi.update(id, { ...link, event_id: null })
    ),
  ])
  await eventApi.remove(eventId)
}

/** Elimina un itinerario: rimuove i luoghi collegati (eventi e link restano) */
export async function deleteItineraryCascade(itineraryId: number) {
  const places = await placeApi.list({ itinerary_id: itineraryId })
  await Promise.all(places.map((p) => placeApi.remove(p.id)))
  await itineraryApi.remove(itineraryId)
}
