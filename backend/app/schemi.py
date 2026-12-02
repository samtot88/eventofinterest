from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field

## DTO Response - Request

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class AuthToken(BaseModel):
    access_token: str
    token_type: str = "bearer"

class NewUser(BaseModel): #signup
    name: str = Field(min_length=3, max_length=30)
    surname: str = Field(min_length=1, max_length=30)
    email: str
    password: str = Field(min_length=8)

class User(BaseModel):
    id: int
    model_config = ConfigDict(from_attributes=True)
    name: str = Field(min_length=3, max_length=30)
    surname: str = Field(min_length=1, max_length=30)
    email: str
    interests: str | None = None
    role: str | None = 'USER'

class UserSaved(User):
    password_hash: str

class Itinerary(BaseModel):
    created_at: datetime | None = None
    start_place: str | None = None
    destination: str | None = None
    name: str | None = None
    description: str | None = None
    type: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
    user_id: int

class ItineraryResponse(Itinerary):
    model_config = ConfigDict(from_attributes=True)
    id: int


class Event(BaseModel):
    title: str
    type: str | None = Field(default=None, max_length=100)
    description: str | None = None
    location: str | None = None
    planned_date: datetime | None = None
    link: str | None = None
    status: Literal["FAVORITE", "TODO", "DONE"] = "TODO"
    user_id: int
    itinerary_id: int | None = None


class EventResponse(Event):
    model_config = ConfigDict(from_attributes=True)
    id: int


class Link(BaseModel):
    title: str
    description: str | None = None
    event_id: int | None = None
    itinerary_id: int | None = None


class LinkResponse(Link):
    model_config = ConfigDict(from_attributes=True)
    id: int


class Participant(BaseModel):
    start_date: datetime
    end_date: datetime
    notes: str | None = None
    event_id: int

class ParticipantResponse(Participant):
    model_config = ConfigDict(from_attributes=True)
    id: int


class Place(BaseModel):
    name: str | None = Field(default=None, max_length=50)
    description: str | None = None
    itinerary_id: int

class PlaceResponse(Place):
    model_config = ConfigDict(from_attributes=True)
    id: int


class Stage(BaseModel):
    stage_number: int | None = None
    description: str | None = None
    place_id: int
    itinerary_id: int

class StageResponse(Stage):
    model_config = ConfigDict(from_attributes=True)
    id: int
