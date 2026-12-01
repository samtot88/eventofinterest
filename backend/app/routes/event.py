# from fastapi import APIRouter, Depends, FastAPI, HTTPException, status
# from sqlalchemy import select
# from sqlalchemy.orm import Session

# from database import get_db
# from schemi import NewUser, User, UserSaved
# from auth import check_hash
# from pydantic import BaseModel, ConfigDict, Field
# from sqlalchemy import select
# from sqlalchemy.orm import Session

# router = APIRouter(prefix="/events", tags=["events"])


# users: dict[str, UserSaved] = {}


# @router.post("/signup", status_code=status.HTTP_201_CREATED)
# def signupUser(dati: NewUser) -> User:
#     if dati.email in users:
#         raise HTTPException(status_code=409, detail="Email già presente")
#     user = UserSaved(name=dati.name, surname=dati.surname, email=dati.email, password_hash=check_hash(dati.password))
#     users[user.email] = user
#     print(user)  # provvisoria: per vedere, nel terminale del server, cosa è finito nel dizionario
#     return user