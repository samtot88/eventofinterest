from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.schemi import Event, EventResponse
from app.modelli import EventsDB, UsersDB
from app.database import get_db
from app.auth import check_hash, current_user
from sqlalchemy import select
from sqlalchemy.orm import Session

router = APIRouter(prefix="/event", tags=["event"])


@router.post("/event", status_code=status.HTTP_201_CREATED)
def add_event(req: Event, db: Session = Depends(get_db)) -> EventResponse:
    eventExist = db.scalar(select(EventsDB)
        .where(EventsDB.title == req.title))
    if eventExist is not None:
        raise HTTPException(status_code=409, detail="Evento già presente")
    event = EventsDB(**req.model_dump())
    print(event)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

@router.get("/events")
def get_events(db: Session = Depends(get_db)) -> list[EventResponse]:
    events = db.scalars(select(EventsDB).order_by(EventsDB.id)).all()
    return events

@router.get("/events/{id}")
def get_event(event_id: int, db: Session = Depends(get_db)) -> EventResponse:
    event = db.get(EventsDB, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Evento non trovato")
    return event