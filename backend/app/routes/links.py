from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.modelli import LinksDB, UsersDB
from app.schemi import Link, LinkResponse

router = APIRouter(prefix="/link", tags=["link"])


@router.get("/links")
def get_links(
    title: str | None = None,
    description: str | None = None,
    event_id: int | None = None,
    itinerary_id: int | None = None,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> list[LinkResponse]:
    query = select(LinksDB)

    if title is not None:
        query = query.where(LinksDB.title == title)
    if description is not None:
        query = query.where(LinksDB.description == description)
    if event_id is not None:
        query = query.where(LinksDB.event_id == event_id)
    if itinerary_id is not None:
        query = query.where(LinksDB.itinerary_id == itinerary_id)

    return db.scalars(query.order_by(LinksDB.id)).all()


@router.post("/link", status_code=status.HTTP_201_CREATED)
def add_link(
    data: Link,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> LinkResponse:
    existing_link = db.scalar(select(LinksDB).where(LinksDB.title == data.title))
    if existing_link is not None:
        raise HTTPException(status_code=409, detail="Link già presente")

    link = LinksDB(**data.model_dump())
    db.add(link)
    db.commit()
    db.refresh(link)
    return link


@router.get("/links/{link_id}")
def get_link(
    link_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> LinkResponse:
    link = db.get(LinksDB, link_id)
    if link is None:
        raise HTTPException(status_code=404, detail="Link non trovato")
    return link


@router.put("/links/{link_id}")
def update_link(
    link_id: int,
    data: Link,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> LinkResponse:
    link = db.get(LinksDB, link_id)
    if link is None:
        raise HTTPException(status_code=404, detail="Link non trovato")

    existing_link = db.scalar(
        select(LinksDB).where(LinksDB.title == data.title, LinksDB.id != link_id)
    )
    if existing_link is not None:
        raise HTTPException(status_code=409, detail="Link già presente")

    for field, value in data.model_dump().items():
        setattr(link, field, value)
    db.commit()
    db.refresh(link)
    return link


@router.delete("/links/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_link(
    link_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> None:
    link = db.get(LinksDB, link_id)
    if link is None:
        raise HTTPException(status_code=404, detail="Link non trovato")
    db.delete(link)
    db.commit()
