""" Quattro strumenti, già pronti:

    calcola_hash(password)                  la password diventa un'impronta (registrazione)
    password_giusta(password, impronta)     True se la password è quella dell'impronta (login)
    crea_biglietto(bambino_id)              il biglietto d'oro: un token JWT firmato (login)
    bambino_corrente                        il controllore all'ingresso: si usa con Depends
"""
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from modelli import BambinoDB, UsersDB

load_dotenv()
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("Manca SECRET_KEY: crea il file .env (README, «Una volta sola»)")

ALGORITMO = "HS256"


# ============================================================ LE PASSWORD
# recommended(): argon2, con le impostazioni sicure scelte da chi ne sa.
password_hash = PasswordHash.recommended()

def check_hash(password: str) -> str:
    """Dalla password, l'impronta. Ogni volta diversa: c'è il sale."""
    return password_hash.hash(password)

def check_psw(password: str, impronta: str) -> bool:
    """Rifà il calcolo con il sale scritto nell'impronta, e confronta."""
    return password_hash.verify(password, impronta)


def create_jwt(username: str, minuti: int = 30) -> str:
    scadenza = datetime.now(timezone.utc) + timedelta(minutes=minuti)
    dati = {"sub": username, "exp": scadenza}
    return jwt.encode(dati, SECRET_KEY, algorithm=ALGORITMO)


def read_jwt(biglietto: str) -> str | None: #restituisce l'username o l'email
    try:
        dati = jwt.decode(biglietto, SECRET_KEY, algorithms=[ALGORITMO])
    except jwt.InvalidTokenError:
        return None
    
    username = dati.get("sub") #username o email unica
    if not isinstance(username, str) or not username:
        return None

    return username

# ============================================================ IL CONTROLLORE ALL'INGRESSO
# Legge l'header «Authorization: Bearer <biglietto>».
# Su /docs compare il lucchetto Authorize: lì si incolla il biglietto.
controllore = HTTPBearer(auto_error=False)

#restituisce l'oggetto user del DB
def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(controllore),
    db: Session = Depends(get_db),
) -> UsersDB:
    username = (
        read_jwt(credentials.credentials)
        if credentials is not None
        else None
    )

    if username is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenziali non valide",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.scalar(select(UsersDB).where(UsersDB.username == username))
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenziali non valide",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user