import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv()

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg:///eventofinterest")
# postgresql   il database
# +psycopg     il driver: la libreria di ieri, che parla davvero con PostgreSQL
# :///         nessun computer scritto: questo computer, come ieri
# eventofinterest        il nome del database
#
# echo=True: nel terminale del server vedete il SQL che SQLAlchemy scrive per voi.

engine = create_engine(DATABASE_URL)


class Base(DeclarativeBase):
    pass


def get_db():
    with Session(engine) as db:
        yield db