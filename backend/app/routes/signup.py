from fastapi import APIRouter, Depends, FastAPI, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemi import User, UserSaved
from backend.app.auth import check_hash
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

router = APIRouter(prefix="/signup", tags=["user"])


users: dict[str, UserSaved] = {}


@app.post("/signup", status_code=status.HTTP_201_CREATED)
def signupUser(dati: UserSaved) -> User:
    if dati.email in users:
        raise HTTPException(status_code=409, detail="Username già preso")
    user = UserSaved(name=dati.name, surname=dati.surname, email=dati.email, password_hash=check_hash(dati.password))
    users[user.email] = user
    print(user)  # provvisoria: per vedere, nel terminale del server, cosa è finito nel dizionario
    return user