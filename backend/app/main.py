import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import event, itineraries, links, participants, places, user

app = FastAPI(title="Event of Interest")

ORIGINS = os.getenv(
    "ORIGINI_CONSENTITE",
    "http://localhost:3000",
).split(",") 


app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user.router)
app.include_router(event.router)
app.include_router(itineraries.router)
app.include_router(places.router)
app.include_router(links.router)
app.include_router(participants.router)

@app.get("/salute")
def salute() -> dict[str, str]:
    return {"stato": "ok"}

