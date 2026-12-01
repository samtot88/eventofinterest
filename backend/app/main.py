from fastapi import FastAPI

app = FastAPI(title="Event of Interest")


@app.get("/salute")
def salute() -> dict[str, str]:
    return {"stato": "ok"}

