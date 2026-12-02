"""
Tabelle del database definite in schema.sql.
Il nome dei modelli finisce con DB per distinguerli dagli schemi di Pydantic.
"""

from datetime import datetime

from sqlalchemy import CHAR, DateTime, ForeignKey, Integer, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class UsersDB(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str]
    surname: Mapped[str]
    email: Mapped[str] = mapped_column(Text, unique=True)
    password_hash: Mapped[str]
    interests: Mapped[str | None]
    role: Mapped[str] = mapped_column(Text, server_default=text("'USER'"))


class ItinerariesDB(Base):
    __tablename__ = "itineraries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    created_at: Mapped[datetime | None] = mapped_column(DateTime)
    start_place: Mapped[str | None]
    destination: Mapped[str | None]
    name: Mapped[str | None]
    description: Mapped[str | None]
    type: Mapped[str | None]
    start_date: Mapped[datetime | None]
    end_date: Mapped[datetime | None]
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))


class EventsDB(Base):
    __tablename__ = "events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str]
    type: Mapped[str | None] = mapped_column(CHAR(100))
    description: Mapped[str | None]
    location: Mapped[str | None]
    planned_date: Mapped[datetime | None]
    link: Mapped[str | None]
    status: Mapped[str] = mapped_column(Text, server_default=text("'TODO'"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    itinerary_id: Mapped[int] = mapped_column(ForeignKey("itineraries.id"))


class LinksDB(Base):
    __tablename__ = "links"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(Text, unique=True)
    description: Mapped[str | None] = mapped_column(Text)
    event_id: Mapped[int | None] = mapped_column(ForeignKey("events.id"))
    itinerary_id: Mapped[int | None] = mapped_column(ForeignKey("itineraries.id"))


class ParticipantsDB(Base):
    __tablename__ = "participants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    start_date: Mapped[datetime] = mapped_column(DateTime)
    end_date: Mapped[datetime]
    notes: Mapped[str | None]
    event_id: Mapped[int] = mapped_column(ForeignKey("events.id"))


class PlacesDB(Base):
    __tablename__ = "places"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str | None] = mapped_column(String(50))
    description: Mapped[str | None]
    itinerary_id: Mapped[int] = mapped_column(ForeignKey("itineraries.id"))


class StagesDB(Base):
    __tablename__ = "stages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    stage_number: Mapped[int | None]
    description: Mapped[str | None]
    place_id: Mapped[int] = mapped_column(ForeignKey("places.id"))
    itinerary_id: Mapped[int] = mapped_column(ForeignKey("itineraries.id"))