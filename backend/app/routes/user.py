from fastapi import APIRouter, Depends, HTTPException, status

from app.modelli import UsersDB
from app.database import get_db
from app.schemi import AuthToken, LoginRequest, NewUser, User, UserSaved
from app.auth import check_hash, check_psw, create_jwt, current_user
from sqlalchemy.orm import Session
from sqlalchemy import select

router = APIRouter(prefix="/user", tags=["user"])


users: dict[str, UserSaved] = {}


@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup_user(dati: NewUser, db: Session = Depends(get_db)) -> User:
    user = db.scalar(select(UsersDB)
        .where(UsersDB.email.strip().lower() == dati.email.strip().lower()))
    if user is not None:
        raise HTTPException(status_code=409, detail="Email già presente")
    user = UsersDB(name=dati.name, surname=dati.surname, email=dati.email, password_hash=check_hash(dati.password))
    print(user)  # provvisoria: per vedere, nel terminale del server, cosa è finito nel dizionario
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

# LOGIN
# Il login
# riceve le credenziali (username e password, in JSON) e fa tre cose: 
# cerca l'utente, controlla la password, stampa il biglietto. 
# Gli attrezzi sono già in auth.py: check_pwd controlla, crea_biglietto stampa.
@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)) -> AuthToken:
    # user = users.get(req.email)
    user = db.scalar(select(UsersDB)
    .where(UsersDB.email.strip().lower() == req.email.strip().lower()))

    if user is None or not check_psw(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email o password errati")
    
    return AuthToken(access_token=create_jwt(user.email), token_type="bearer")

# PROFILE
@router.get("/me")
def user_profile(user: UsersDB = Depends(current_user)) -> User:
    return user