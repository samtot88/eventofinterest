from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.params import Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.schemi import Event, EventResponse
from app.modelli import EventsDB, ParticipantsDB, UsersDB
from app.database import get_db
from app.auth import check_hash, current_user
from sqlalchemy import select
from sqlalchemy.orm import Session

router = APIRouter(prefix="/event", tags=["event"])


@router.post("/event", status_code=status.HTTP_201_CREATED)
def add_event(req: Event, db: Session = Depends(get_db), user: UsersDB = Depends(current_user)) -> EventResponse:
    eventExist = db.scalar(select(EventsDB)
        .where(EventsDB.title == req.title))
    if eventExist is not None:
        raise HTTPException(status_code=409, detail="Evento già presente")
    event = EventsDB(**req.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

@router.get("/events")
def get_events(
    title: str | None = None,
    event_type: str | None = Query(default=None, alias="type"),
    location: str | None = None,
    event_status: Literal["FAVORITE", "TODO", "DONE"] | None = Query(
        default=None, alias="status"
    ),
    planned_date: datetime | None = None,
    user_id: int | None = None,
    itinerary_id: int | None = None,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> list[EventResponse]:
    query = select(EventsDB)

    if title is not None:
        query = query.where(EventsDB.title == title)
    if event_type is not None:
        query = query.where(EventsDB.type == event_type)
    if location is not None:
        query = query.where(EventsDB.location == location)
    if event_status is not None:
        query = query.where(EventsDB.status == event_status)
    if planned_date is not None:
        query = query.where(EventsDB.planned_date == planned_date)
    if user_id is not None:
        query = query.where(EventsDB.user_id == user_id)
    if itinerary_id is not None:
        query = query.where(EventsDB.itinerary_id == itinerary_id)

    return db.scalars(query.order_by(EventsDB.id)).all()

@router.get("/events/{event_id}")
def get_event(event_id: int, db: Session = Depends(get_db), user: UsersDB = Depends(current_user)) -> EventResponse:
    event = db.get(EventsDB, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    return event

@router.delete("/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, db: Session = Depends(get_db), user: UsersDB = Depends(current_user)) -> None:
    event = db.get(EventsDB, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    db.delete(event)
    db.commit()

# Modifica evento
@router.put("/events/{event_id}", status_code=status.HTTP_200_OK)
def update_event(event_id: int, data: Event, db: Session = Depends(get_db), user: UsersDB = Depends(current_user)) -> EventResponse:
    event = db.get(EventsDB, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Evento non trovato")

    for field, value in data.model_dump().items():
        setattr(event, field, value)
    db.commit()
    db.refresh(event)

    # Aggiunge l'evento nello storico con status DONE e data pianificazione valorizzata
    if data.status == "DONE" and data.planned_date is not None:
        already_done = db.scalar(
            select(ParticipantsDB).where(ParticipantsDB.event_id == event_id)
        )
        if already_done is None:
            event_done = ParticipantsDB(
                start_date=data.planned_date,
                end_date=data.planned_date,
                event_id=event_id,
            )
            db.add(event_done)
            db.commit()

    return event

@router.get("/events/{user_id}/events")
def user_events(user_id: int, db: Session = Depends(get_db), user: UsersDB = Depends(current_user)) -> list[EventResponse]:

    # verifico se l'utente esiste
    userid = db.get(UsersDB, user_id)    
    if userid is None:
        raise HTTPException(status_code=404, detail="Utente non trovato")

    # cerco gli eventi associati all'utente
    events = db.scalars(select(EventsDB)
           .where(EventsDB.user_id == user_id)).all()
    return events
