from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routes import signup

app = FastAPI(title="Event of Interest")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(signup.router)

@app.get("/salute")
def salute() -> dict[str, str]:
    return {"stato": "ok"}

