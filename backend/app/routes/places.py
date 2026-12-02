from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.modelli import PlacesDB, UsersDB
from app.schemi import Place, PlaceResponse

router = APIRouter(prefix="/place", tags=["place"])


@router.get("/places")
def get_places(
    name: str | None = None,
    description: str | None = None,
    itinerary_id: int | None = None,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> list[PlaceResponse]:
    query = select(PlacesDB)

    if name is not None:
        query = query.where(PlacesDB.name == name)
    if description is not None:
        query = query.where(PlacesDB.description == description)
    if itinerary_id is not None:
        query = query.where(PlacesDB.itinerary_id == itinerary_id)

    return db.scalars(query.order_by(PlacesDB.id)).all()


@router.post("/place", status_code=status.HTTP_201_CREATED)
def add_place(
    data: Place,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> PlaceResponse:
    placeExist = db.scalar(select(PlacesDB)
            .where(PlacesDB.name == data.name))
    if placeExist is not None:
            raise HTTPException(status_code=409, detail="Luogo già presente")
    place = PlacesDB(**data.model_dump())
    db.add(place)
    db.commit()
    db.refresh(place)
    return place


@router.get("/places/{place_id}")
def get_place(
    place_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> PlaceResponse:
    place = db.get(PlacesDB, place_id)
    if place is None:
        raise HTTPException(status_code=404, detail="Luogo non trovato")
    return place


@router.put("/places/{place_id}")
def update_place(
    place_id: int,
    data: Place,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> PlaceResponse:
    place = db.get(PlacesDB, place_id)
    if place is None:
        raise HTTPException(status_code=404, detail="Luogo non trovato")

    for field, value in data.model_dump().items():
        setattr(place, field, value)
    db.commit()
    db.refresh(place)
    return place


@router.delete("/places/{place_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_place(
    place_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> None:
    place = db.get(PlacesDB, place_id)
    if place is None:
        raise HTTPException(status_code=404, detail="Luogo non trovato")
    db.delete(place)
    db.commit()
