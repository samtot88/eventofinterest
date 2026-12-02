from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.modelli import ParticipantsDB, UsersDB
from app.schemi import Participant, ParticipantResponse

router = APIRouter(prefix="/participant", tags=["participant"])


@router.get("/participants")
def get_participants(
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    notes: str | None = None,
    event_id: int | None = None,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> list[ParticipantResponse]:
    query = select(ParticipantsDB)

    if start_date is not None:
        query = query.where(ParticipantsDB.start_date == start_date)
    if end_date is not None:
        query = query.where(ParticipantsDB.end_date == end_date)
    if notes is not None:
        query = query.where(ParticipantsDB.notes == notes)
    if event_id is not None:
        query = query.where(ParticipantsDB.event_id == event_id)

    return db.scalars(query.order_by(ParticipantsDB.id)).all()


@router.post("/participant", status_code=status.HTTP_201_CREATED)
def add_participant(
    data: Participant,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> ParticipantResponse:
    participant = ParticipantsDB(**data.model_dump())
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return participant


@router.get("/participants/{participant_id}")
def get_participant(
    participant_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> ParticipantResponse:
    participant = db.get(ParticipantsDB, participant_id)
    if participant is None:
        raise HTTPException(status_code=404, detail="Partecipante non trovato")
    return participant


@router.put("/participants/{participant_id}")
def update_participant(
    participant_id: int,
    data: Participant,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> ParticipantResponse:
    participant = db.get(ParticipantsDB, participant_id)
    if participant is None:
        raise HTTPException(status_code=404, detail="Partecipante non trovato")

    for field, value in data.model_dump().items():
        setattr(participant, field, value)
    db.commit()
    db.refresh(participant)
    return participant


@router.delete(
    "/participants/{participant_id}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_participant(
    participant_id: int,
    db: Session = Depends(get_db),
    user: UsersDB = Depends(current_user),
) -> None:
    participant = db.get(ParticipantsDB, participant_id)
    if participant is None:
        raise HTTPException(status_code=404, detail="Partecipante non trovato")
    db.delete(participant)
    db.commit()
