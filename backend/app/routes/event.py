from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.schemi import Event, EventResponse
from modelli import EventsDB, UsersDB
from database import get_db
from auth import check_hash, current_user
from sqlalchemy import select
from sqlalchemy.orm import Session

router = APIRouter(prefix="/events", tags=["events"])


@router.post("/event", status_code=status.HTTP_201_CREATED)
def add_event(req: Event, db: Session = Depends(get_db)) -> EventResponse:
    eventExist = db.scalar(select(EventsDB)
        .where(EventsDB.title == req.title))
    if eventExist is not None:
        raise HTTPException(status_code=409, detail="Evento già presente")
    event = EventsDB(req.model_dump())
    print(event)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event