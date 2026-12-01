# from fastapi.testclient import TestClient

# from app.main import app

# client = TestClient(app)


# def test_salute():
#     risposta = client.get("/salute")
#     assert risposta.status_code == 200
#     assert risposta.json() == {"stato": "ok"}
from sqlalchemy import text

from app.database import engine


def test_salute(client):
    risposta = client.get("/salute")
    assert risposta.status_code == 200
    assert risposta.json() == {"stato": "ok"}


def test_il_database_dei_test_e_collegato():
    with engine.connect() as conn:
        assert conn.execute(text("SELECT current_database()")).scalar() == "eventofinterest_test"
        assert conn.execute(text("SELECT count(*) FROM users")).scalar() == 0