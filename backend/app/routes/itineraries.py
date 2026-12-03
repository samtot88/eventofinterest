from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.params import Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.modelli import ItinerariesDB, ParticipantsDB, PlacesDB, UsersDB
from app.schemi import Itinerary, ItineraryResponse

router = APIRouter(prefix="/itinerary", tags=["itinerary"])


@router.get("/itineraries")
def get_itineraries(
    start_place: str | None = None,
    destination: str | None = None,
    name: str | None = None,
    description: str | None = None,
    itinerary_type: str | None = Query(default=None, alias="type"),
    created_at: datetime | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    user_id: int | None = None,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> list[ItineraryResponse]:
    query = select(ItinerariesDB)

    if start_place is not None:
        query = query.where(ItinerariesDB.start_place == start_place)
    if destination is not None:
        query = query.where(ItinerariesDB.destination == destination)
    if name is not None:
        query = query.where(ItinerariesDB.name == name)
    if description is not None:
        query = query.where(ItinerariesDB.description == description)
    if itinerary_type is not None:
        query = query.where(ItinerariesDB.type == itinerary_type)
    if created_at is not None:
        query = query.where(ItinerariesDB.created_at == created_at)
    if start_date is not None:
        query = query.where(ItinerariesDB.start_date == start_date)
    if end_date is not None:
        query = query.where(ItinerariesDB.end_date == end_date)
    if user_id is not None:
        query = query.where(ItinerariesDB.user_id == user_id)

    return db.scalars(query.order_by(ItinerariesDB.id)).all()


@router.post("/itinerary", status_code=status.HTTP_201_CREATED)
def add_itinerary(
    data: Itinerary,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> ItineraryResponse:
    itinerary = ItinerariesDB(**data.model_dump())
    db.add(itinerary)
    db.commit()
    db.refresh(itinerary)
    return itinerary


@router.get("/itineraries/{itinerary_id}")
def get_itinerary(
    itinerary_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> ItineraryResponse:
    itinerary = db.get(ItinerariesDB, itinerary_id)
    if itinerary is None:
        raise HTTPException(status_code=404, detail="Itinerario non trovato")
    return itinerary


@router.put("/itineraries/{itinerary_id}")
def update_itinerary(
    itinerary_id: int,
    data: Itinerary,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> ItineraryResponse:
    itinerary = db.get(ItinerariesDB, itinerary_id)
    if itinerary is None:
        raise HTTPException(status_code=404, detail="Itinerario non trovato")

    for field, value in data.model_dump().items():
        setattr(itinerary, field, value)
    db.commit()
    db.refresh(itinerary)
    return itinerary


@router.delete("/itineraries/{itinerary_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_itinerary(
    itinerary_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> None:
    itinerary = db.get(ItinerariesDB, itinerary_id)
    if itinerary is None:
        raise HTTPException(status_code=404, detail="Itinerario non trovato")
    db.delete(itinerary)
    db.commit()
